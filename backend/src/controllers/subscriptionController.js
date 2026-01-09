import { Subscription } from '../models/Subscription.js';
import { Business } from '../models/Business.js';
import { createOrder, verifyPaymentSignature, PRO_PLAN_AMOUNT } from '../services/razorpayService.js';

export const createSubscriptionOrder = async (req, res, next) => {
  try {
    const { businessId } = req.body;

    const business = await Business.findById(businessId);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found',
      });
    }

    if (business.user_id !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const order = await createOrder(
      PRO_PLAN_AMOUNT,
      'INR',
      `business_${businessId}_${Date.now()}`
    );

    res.json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const {
      businessId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    const business = await Business.findById(businessId);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found',
      });
    }

    if (business.user_id !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    const isValid = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed',
      });
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);

    await Subscription.create({
      businessId,
      planType: 'pro',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      startDate,
      endDate,
      amount: PRO_PLAN_AMOUNT,
      status: 'active',
    });

    await Business.update(businessId, { plan: 'pro' });

    res.json({
      success: true,
      message: 'Payment verified and subscription activated',
    });
  } catch (error) {
    next(error);
  }
};

export const getSubscription = async (req, res, next) => {
  try {
    const { businessId } = req.params;

    const subscription = await Subscription.getActiveSubscription(businessId);

    res.json({
      success: true,
      data: { subscription },
    });
  } catch (error) {
    next(error);
  }
};

export const getSubscriptionHistory = async (req, res, next) => {
  try {
    const { businessId } = req.params;

    const subscriptions = await Subscription.findByBusinessId(businessId);

    res.json({
      success: true,
      data: { subscriptions },
    });
  } catch (error) {
    next(error);
  }
};

export const cancelSubscription = async (req, res, next) => {
  try {
    const { businessId } = req.params;

    const subscription = await Subscription.getActiveSubscription(businessId);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found',
      });
    }

    await Subscription.cancel(subscription.id);
    await Business.update(businessId, { plan: 'free' });

    res.json({
      success: true,
      message: 'Subscription cancelled successfully',
    });
  } catch (error) {
    next(error);
  }
};
