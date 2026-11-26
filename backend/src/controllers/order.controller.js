const Order = require('../models/order.model');
const Item = require('../models/item.model');
const stripeService = require('../services/stripeService');

const resolveCustomerEmail = customer => String(customer?.email || customer?.customerEmail || '').trim();

exports.create = async (req, res) => {
  const { customer, items, paymentMethod = 'cash' } = req.body;
  if (!customer?.name?.trim() || !customer?.phone?.trim()) {
    return res.status(400).json({ message: 'Customer name and phone are required' });
  }
  const customerEmail = resolveCustomerEmail(customer);
  if (paymentMethod === 'stripe' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return res.status(400).json({ message: 'Enter a valid email address for Stripe checkout' });
  }
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: 'Cart is empty' });

  const docs = await Item.find({ _id: { $in: items.map(i => i.itemId) } });
  const lines = []; const reserved = []; let total = 0;
  for (const l of items) {
    const d = docs.find(x => String(x._id) === String(l.itemId));
    const qty = Number(l.quantity);
    if (!d || !Number.isInteger(qty) || qty < 1) return res.status(400).json({ message: 'Invalid item in cart' });
    if (qty > d.quantity) return res.status(400).json({ message: `Not enough stock for "${d.name}"` });
    const updated = await Item.findOneAndUpdate(
      { _id: d._id, quantity: { $gte: qty } },
      { $inc: { quantity: -qty } },
      { new: true },
    );
    if (!updated) {
      for (const r of reserved) await Item.findByIdAndUpdate(r.id, { $inc: { quantity: r.quantity } });
      return res.status(400).json({ message: `Not enough stock for "${d.name}"` });
    }
    reserved.push({ id: d._id, quantity: qty });
    lines.push({ item: d._id, name: d.name, price: d.price, quantity: qty });
    total += d.price * qty;
  }

  let createdOrder;
  try {
    const normalizedCustomer = {
      name: customer.name.trim(),
      phone: customer.phone.trim(),
      email: customerEmail,
      address: customer.address?.trim() || '',
    };

    const order = await Order.create({
      customer: normalizedCustomer,
      items: lines,
      totalPrice: total,
      paymentMethod: ['cash', 'stripe'].includes(paymentMethod) ? paymentMethod : 'cash',
      paymentStatus: 'pending',
      status: 'opened',
      stripeDetails: { sessionId: '', paymentIntentId: '', customerEmail: normalizedCustomer.email },
    });
    createdOrder = order;

    if (paymentMethod === 'stripe') {
      const origin = process.env.APP_URL || 'http://localhost:4200';
      const session = await stripeService.createCheckoutSession({
        orderId: order._id,
        amount: total,
        items: lines,
        customer: {
          name: normalizedCustomer.name,
          email: normalizedCustomer.email,
          address: normalizedCustomer.address,
        },
        successUrl: `${origin}/buy?orderId=${order._id}&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}/buy?orderId=${order._id}&cancelled=true`,
      });

      order.stripeDetails = {
        sessionId: session.id,
        paymentIntentId: session.payment_intent || '',
        customerEmail: session.customer_email || normalizedCustomer.email,
      };
      await order.save();

      return res.status(201).json({
        _id: order._id,
        totalPrice: total,
        paymentMethod: 'stripe',
        paymentStatus: 'pending',
        checkoutUrl: session.url,
        status: order.status,
      });
    }

    res.status(201).json({
      _id: order._id,
      totalPrice: total,
      paymentMethod: 'cash',
      paymentStatus: 'pending',
      status: order.status,
    });
  } catch (error) {
    for (const r of reserved) await Item.findByIdAndUpdate(r.id, { $inc: { quantity: r.quantity } });
    if (error.stripeRequest) {
      if (createdOrder) await Order.findByIdAndDelete(createdOrder._id);
      return res.status(502).json({ message: `Stripe checkout could not be started: ${error.message}` });
    }
    throw error;
  }
};

exports.getStatus = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const sessionId = String(req.query.session_id || order.stripeDetails?.sessionId || '').trim();

  if (order.paymentMethod !== 'stripe' || !sessionId) {
    return res.json({
      orderId: order._id,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      status: order.status,
      stripeDetails: order.stripeDetails,
      verified: order.paymentStatus === 'paid',
    });
  }

  try {
    const session = await stripeService.retrieveCheckoutSession(sessionId);
    const paid = session.payment_status === 'paid' || session.status === 'complete';
    const failed = session.status === 'expired' || session.payment_status === 'unpaid';

    const update = {
      paymentStatus: paid ? 'paid' : failed ? 'failed' : 'pending',
      status: paid ? 'closed' : order.status,
      'stripeDetails.sessionId': session.id,
      'stripeDetails.paymentIntentId': session.payment_intent || order.stripeDetails?.paymentIntentId || '',
      'stripeDetails.customerEmail': session.customer_email || session.customer_details?.email || order.stripeDetails?.customerEmail || '',
    };

    const savedOrder = await Order.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });

    return res.json({
      orderId: savedOrder._id,
      paymentMethod: savedOrder.paymentMethod,
      paymentStatus: savedOrder.paymentStatus,
      status: savedOrder.status,
      stripeDetails: savedOrder.stripeDetails,
      verified: savedOrder.paymentStatus === 'paid',
      session,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

exports.list = async (req, res) => {
  const f = {};
  if (['opened', 'closed'].includes(req.query.status)) f.status = req.query.status;
  res.json(await Order.find(f).sort('-createdAt'));
};
exports.getOne = async (req, res) => {
  const o = await Order.findById(req.params.id);
  if (!o) return res.status(404).json({ message: 'Order not found' });
  res.json(o);
};
exports.update = async (req, res) => {
  const upd = {};
  if (req.body.status !== undefined) upd.status = req.body.status;
  const noteText = String(req.body.note || '').trim();
  const update = { $set: upd };
  if (noteText) update.$push = { noteHistory: { text: noteText, createdAt: new Date() } };
  const o = await Order.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  if (!o) return res.status(404).json({ message: 'Order not found' });
  res.json(o);
};
