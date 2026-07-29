const crypto = require('crypto');
const { config } = require('../config/env');

/**
 * Payment Provider Abstraction Layer
 * Supports Razorpay & Stripe with sandbox/test mode fallbacks
 */

let razorpayInstance = null;
let stripeInstance = null;

function getRazorpay() {
  if (config.payment.razorpayKeyId && !config.payment.razorpayKeyId.includes('dummy')) {
    if (!razorpayInstance) {
      try {
        const Razorpay = require('razorpay');
        razorpayInstance = new Razorpay({
          key_id: config.payment.razorpayKeyId,
          key_secret: config.payment.razorpayKeySecret
        });
      } catch (e) {
        console.warn('Razorpay SDK initialization failed:', e.message);
      }
    }
  }
  return razorpayInstance;
}

function getStripe() {
  if (config.payment.stripeSecretKey && !config.payment.stripeSecretKey.includes('dummy')) {
    if (!stripeInstance) {
      try {
        const Stripe = require('stripe');
        stripeInstance = Stripe(config.payment.stripeSecretKey);
      } catch (e) {
        console.warn('Stripe SDK initialization failed:', e.message);
      }
    }
  }
  return stripeInstance;
}

/**
 * Create Payment Order / PaymentIntent on Provider Backend
 */
async function createProviderOrder({ paymentId, amount, currency = 'INR', description = 'School Fee Payment', notes = {} }) {
  const provider = config.payment.provider || 'Razorpay';

  if (provider === 'Razorpay') {
    const rzp = getRazorpay();
    const amountInPaise = Math.round(Number(amount) * 100);

    if (rzp) {
      const order = await rzp.orders.create({
        amount: amountInPaise,
        currency,
        receipt: paymentId,
        notes
      });
      return {
        provider: 'Razorpay',
        orderId: order.id,
        amount: amount,
        currency: currency,
        keyId: config.payment.razorpayKeyId
      };
    } else {
      // Simulated Razorpay Order for Test Sandbox
      const orderId = 'order_sim_' + crypto.randomBytes(8).toString('hex');
      return {
        provider: 'Razorpay',
        orderId,
        amount,
        currency,
        keyId: config.payment.razorpayKeyId || 'rzp_test_simulated_key'
      };
    }
  } else if (provider === 'Stripe') {
    const stripe = getStripe();
    const amountInCents = Math.round(Number(amount) * 100);

    if (stripe) {
      const intent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: currency.toLowerCase(),
        description,
        metadata: { paymentId, ...notes }
      });
      return {
        provider: 'Stripe',
        orderId: intent.id,
        clientSecret: intent.client_secret,
        amount,
        currency
      };
    } else {
      // Simulated Stripe Intent for Test Sandbox
      const intentId = 'pi_sim_' + crypto.randomBytes(8).toString('hex');
      return {
        provider: 'Stripe',
        orderId: intentId,
        clientSecret: intentId + '_secret_simulated',
        amount,
        currency
      };
    }
  }

  throw new Error(`Unsupported payment provider: ${provider}`);
}

/**
 * Verify Razorpay Signature
 */
function verifyRazorpaySignature(orderId, paymentId, signature) {
  const secret = config.payment.razorpayKeySecret;
  if (!secret || secret.includes('dummy')) {
    // In simulated test mode, accept simulated signature or match test
    return true;
  }
  const body = orderId + '|' + paymentId;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body.toString())
    .digest('hex');
  return expectedSignature === signature;
}

/**
 * Verify Webhook Signature
 */
function verifyWebhookSignature(payload, signature, provider = 'Razorpay') {
  if (provider === 'Razorpay') {
    const secret = config.payment.razorpayWebhookSecret;
    if (!secret || secret.includes('dummy')) return true;
    const expected = crypto
      .createHmac('sha256', secret)
      .update(typeof payload === 'string' ? payload : JSON.stringify(payload))
      .digest('hex');
    return expected === signature;
  } else if (provider === 'Stripe') {
    const stripe = getStripe();
    if (!stripe) return true;
    try {
      stripe.webhooks.constructEvent(payload, signature, config.payment.stripeWebhookSecret);
      return true;
    } catch (err) {
      return false;
    }
  }
  return true;
}

module.exports = {
  createProviderOrder,
  verifyRazorpaySignature,
  verifyWebhookSignature
};
