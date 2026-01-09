import Razorpay from 'razorpay';
import crypto from 'crypto';
import { config } from '../config/env.js';

let razorpay = null;

if (config.razorpay.keyId && config.razorpay.keySecret) {
  razorpay = new Razorpay({
    key_id: config.razorpay.keyId,
    key_secret: config.razorpay.keySecret,
  });
}

export const createOrder = async (amount, currency = 'INR', receipt) => {
  if (!razorpay) {
    throw new Error('Razorpay not configured');
  }

  const options = {
    amount: Math.round(amount * 100),
    currency,
    receipt,
    payment_capture: 1,
  };

  try {
    const order = await razorpay.orders.create(options);
    return order;
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    throw error;
  }
};

export const verifyPaymentSignature = (orderId, paymentId, signature) => {
  if (!config.razorpay.keySecret) {
    throw new Error('Razorpay secret not configured');
  }

  const body = orderId + '|' + paymentId;
  const expectedSignature = crypto
    .createHmac('sha256', config.razorpay.keySecret)
    .update(body.toString())
    .digest('hex');

  return expectedSignature === signature;
};

export const fetchPayment = async (paymentId) => {
  if (!razorpay) {
    throw new Error('Razorpay not configured');
  }

  try {
    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
  } catch (error) {
    console.error('Razorpay payment fetch error:', error);
    throw error;
  }
};

export const PRO_PLAN_AMOUNT = 999;
export const PRO_PLAN_CURRENCY = 'INR';
