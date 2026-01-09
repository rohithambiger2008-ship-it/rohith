import Razorpay from 'razorpay';
import config from '../config/env.js';

const razorpay = new Razorpay({
  key_id: config.razorpay.keyId,
  key_secret: config.razorpay.keySecret,
});

const PLANS = {
  pro: {
    name: 'Pro Plan',
    amount: 99900, // ₹999 in paise
    currency: 'INR',
    period: 'yearly',
    description: 'Pro plan with advanced features',
    features: [
      'Custom domain branding',
      'Advanced analytics',
      'Unlimited services',
      'Priority support',
      'Remove platform branding',
    ],
  },
  free: {
    name: 'Free Plan',
    amount: 0,
    currency: 'INR',
    period: 'lifetime',
    description: 'Basic plan with limited features',
    features: [
      '5 services limit',
      'Basic analytics',
      'Platform branding',
      'Email support',
    ],
  },
};

export const razorpayService = {
  PLANS,

  async createOrder(planType = 'pro') {
    if (planType === 'free') {
      return {
        id: 'free_order',
        amount: 0,
        currency: 'INR',
        plan: PLANS.free,
      };
    }

    const plan = PLANS[planType];
    if (!plan) {
      throw new Error('Invalid plan type');
    }

    const options = {
      amount: plan.amount,
      currency: plan.currency,
      receipt: `order_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      notes: {
        planType,
      },
    };

    const order = await razorpay.orders.create(options);
    
    return {
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      plan,
    };
  },

  async verifyPayment(orderId, paymentId, signature) {
    try {
      const sign = razorpay.utils.sha256(orderId + '|' + paymentId);
      const expectedSignature = config.razorpay.keySecret;

      if (sign !== expectedSignature) {
        throw new Error('Invalid signature');
      }

      return {
        verified: true,
        paymentId,
        orderId,
      };
    } catch (error) {
      console.error('Payment verification failed:', error);
      return {
        verified: false,
        error: error.message,
      };
    }
  },

  async createSubscription(businessId, planType, paymentId, orderId) {
    const plan = PLANS[planType];
    const startDate = new Date();
    const endDate = new Date();
    
    if (planType === 'pro') {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 100);
    }

    return {
      businessId,
      planType,
      razorpayPaymentId: paymentId,
      razorpayOrderId: orderId,
      startDate,
      endDate,
      status: 'active',
    };
  },

  getPlanDetails(planType) {
    return PLANS[planType] || PLANS.free;
  },

  async refundPayment(paymentId, amount) {
    try {
      const refund = await razorpay.refunds.create({
        payment_id: paymentId,
        amount,
        currency: 'INR',
      });

      return {
        success: true,
        refundId: refund.id,
        amount: refund.amount,
      };
    } catch (error) {
      console.error('Refund failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  },
};

export default razorpayService;
