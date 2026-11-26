const express = require('express');
const stripeService = require('../services/stripeService');
const Order = require('../models/order.model');
const router = express.Router();

router.post('/webhook', async (req, res) => {
  if (!req.body || !Buffer.isBuffer(req.body)) {
    return res.status(400).send('Missing raw webhook body');
  }

  let event;
  try {
    event = stripeService.verifyWebhookSignature(req.body, req.headers['stripe-signature']);
  } catch (error) {
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const orderId = session.metadata?.orderId;
      if (orderId) {
        await Order.findByIdAndUpdate(orderId, {
          $set: {
            paymentStatus: 'paid',
            status: 'closed',
            'stripeDetails.sessionId': session.id,
            'stripeDetails.paymentIntentId': session.payment_intent || '',
            'stripeDetails.customerEmail': session.customer_email || session.customer_details?.email || '',
          },
        });
      }
    }

    if (event.type === 'checkout.session.expired' || event.type === 'checkout.session.async_payment_failed') {
      const session = event.data.object;
      const orderId = session.metadata?.orderId;
      if (orderId) {
        await Order.findByIdAndUpdate(orderId, {
          $set: {
            paymentStatus: 'failed',
            'stripeDetails.sessionId': session.id,
            'stripeDetails.paymentIntentId': session.payment_intent || '',
            'stripeDetails.customerEmail': session.customer_email || session.customer_details?.email || '',
          },
        });
      }
    }
  } catch (error) {
    console.error('Stripe webhook processing error:', error);
    return res.status(500).send('Webhook processing failed');
  }

  res.json({ received: true });
});

module.exports = router;
