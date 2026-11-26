const crypto = require('crypto');

class StripeService {
  constructor() {
    this.apiBase = 'https://api.stripe.com/v1';
  }

  get secretKey() {
    return process.env.STRIPE_SECRET_KEY;
  }

  get webhookSecret() {
    return process.env.STRIPE_WEBHOOK_SECRET;
  }

  isConfigured() {
    return Boolean(this.secretKey && this.secretKey.startsWith('sk_'));
  }

  serializeFormData(data, prefix = '') {
    if (data === undefined || data === null) return '';
    const parts = [];

    if (Array.isArray(data)) {
      data.forEach((item, index) => {
        const key = `${prefix}[${index}]`;
        if (typeof item === 'object' && item !== null) {
          parts.push(this.serializeFormData(item, key));
        } else if (item !== undefined && item !== null) {
          parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(item))}`);
        }
      });
      return parts.filter(Boolean).join('&');
    }

    if (typeof data === 'object') {
      Object.entries(data).forEach(([key, value]) => {
        const field = prefix ? `${prefix}[${key}]` : key;
        if (value !== undefined && value !== null) {
          if (typeof value === 'object') {
            parts.push(this.serializeFormData(value, field));
          } else {
            parts.push(`${encodeURIComponent(field)}=${encodeURIComponent(String(value))}`);
          }
        }
      });
      return parts.filter(Boolean).join('&');
    }

    if (prefix) {
      return `${encodeURIComponent(prefix)}=${encodeURIComponent(String(data))}`;
    }
    return `${encodeURIComponent(String(data))}`;
  }

  async request(path, body = {}, method = 'POST') {
    if (!this.isConfigured()) {
      throw new Error('Stripe is not configured. Add STRIPE_SECRET_KEY to the backend .env file.');
    }

    let response;
    try {
      response = await fetch(`${this.apiBase}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        ...(method === 'GET' ? {} : { body: this.serializeFormData(body) }),
      });
    } catch (error) {
      error.stripeRequest = true;
      throw error;
    }

    const text = await response.text();
    let json;
    try { json = JSON.parse(text); } catch { json = { message: text || 'Stripe request failed' }; }

    if (!response.ok) {
      const message = json?.error?.message || json?.message || 'Stripe request failed';
      const error = new Error(message);
      error.stripeRequest = true;
      throw error;
    }

    return json;
  }

  async createCheckoutSession({ orderId, amount, items, customer, successUrl, cancelUrl }) {
    const currency = (process.env.STRIPE_CURRENCY || 'usd').toLowerCase();
    const payload = {
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { orderId: String(orderId) },
      line_items: items.map(item => ({
        quantity: Number(item.quantity) || 1,
        price_data: {
          currency,
          product_data: {
            name: String(item.name || 'Item'),
          },
          unit_amount: Math.round(Number(item.price || 0) * 100),
        },
      })),
    };

    if (customer?.email) payload.customer_email = customer.email;

    return this.request('/checkout/sessions', payload);
  }

  async retrieveCheckoutSession(sessionId) {
    if (!sessionId) throw new Error('A Stripe session id is required');
    return this.request(`/checkout/sessions/${sessionId}`, {}, 'GET');
  }

  verifyWebhookSignature(rawBody, signature) {
    if (!this.webhookSecret) {
      throw new Error('STRIPE_WEBHOOK_SECRET is not configured in the backend .env file.');
    }
    if (!signature) {
      throw new Error('Missing Stripe signature header');
    }

    const payload = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody || '');
    const parts = signature.split(',').reduce((acc, segment) => {
      const [key, value] = segment.split('=');
      if (key && value) acc[key] = value;
      return acc;
    }, {});

    const timestamp = Number(parts.t);
    const signatureHash = parts.v1;
    if (!timestamp || !signatureHash) throw new Error('Invalid Stripe webhook signature');

    const expected = crypto.createHmac('sha256', this.webhookSecret)
      .update(`${timestamp}.${payload.toString('utf8')}`)
      .digest('hex');

    const expectedBuffer = Buffer.from(expected, 'hex');
    const providedBuffer = Buffer.from(signatureHash, 'hex');
    if (expectedBuffer.length !== providedBuffer.length || !crypto.timingSafeEqual(expectedBuffer, providedBuffer)) {
      throw new Error('Stripe webhook signature verification failed');
    }

    return JSON.parse(payload.toString('utf8'));
  }
}

module.exports = new StripeService();
