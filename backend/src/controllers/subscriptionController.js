import subscriptionModel from '../models/Subscription.js';
import businessModel from '../models/Business.js';
import { razorpayService } from '../services/razorpayService.js';
import { AppError } from '../middleware/errorHandler.js';

export const subscriptionController = {
  async createOrder(req, res, next) {
    try {
      const { businessId, planType } = req.body;

      const business = await businessModel.findById(businessId);
      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized', 403);
      }

      const order = await razorpayService.createOrder(planType);

      res.json({
        success: true,
        data: {
          orderId: order.id,
          amount: order.amount,
          currency: order.currency,
          plan: order.plan,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async verifyPayment(req, res, next) {
    try {
      const { businessId, paymentId, orderId, signature, planType } = req.body;

      const business = await businessModel.findById(businessId);
      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized', 403);
      }

      if (planType === 'pro') {
        const verification = await razorpayService.verifyPayment(orderId, paymentId, signature);
        if (!verification.verified) {
          throw new AppError('Payment verification failed', 400);
        }
      }

      const subscriptionData = await razorpayService.createSubscription(
        businessId,
        planType,
        paymentId,
        orderId
      );

      const subscription = await subscriptionModel.create({
        businessId,
        planType: subscriptionData.planType,
        razorpaySubscriptionId: `sub_${Date.now()}`,
        startDate: subscriptionData.startDate,
        endDate: subscriptionData.endDate,
      });

      await businessModel.updatePlan(businessId, planType);

      res.json({
        success: true,
        message: 'Subscription activated successfully',
        data: { subscription },
      });
    } catch (error) {
      next(error);
    }
  },

  async getSubscription(req, res, next) {
    try {
      const { businessId } = req.params;
      const subscription = await subscriptionModel.findByBusinessId(businessId);
      const business = await businessModel.findById(businessId);

      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized', 403);
      }

      const planDetails = razorpayService.getPlanDetails(subscription?.plan_type || business.plan);

      res.json({
        success: true,
        data: {
          subscription,
          currentPlan: subscription?.plan_type || business.plan,
          planDetails,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async cancelSubscription(req, res, next) {
    try {
      const { businessId } = req.params;
      const business = await businessModel.findById(businessId);

      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized', 403);
      }

      const subscription = await subscriptionModel.findByBusinessId(businessId);
      if (!subscription) {
        throw new AppError('No active subscription found', 404);
      }

      await subscriptionModel.cancel(subscription.id);
      await businessModel.updatePlan(businessId, 'free');

      res.json({
        success: true,
        message: 'Subscription cancelled successfully',
      });
    } catch (error) {
      next(error);
    }
  },

  async getHistory(req, res, next) {
    try {
      const { businessId } = req.params;
      const business = await businessModel.findById(businessId);

      if (!business) {
        throw new AppError('Business not found', 404);
      }

      if (business.user_id !== req.user.id) {
        throw new AppError('Not authorized', 403);
      }

      const history = await subscriptionModel.getSubscriptionHistory(businessId);

      res.json({
        success: true,
        data: { history },
      });
    } catch (error) {
      next(error);
    }
  },

  async getPlans(req, res, next) {
    try {
      const plans = {
        free: {
          name: 'Free Plan',
          price: 0,
          features: [
            { name: 'Up to 5 services', included: true },
            { name: 'Basic analytics', included: true },
            { name: 'Platform branding', included: true },
            { name: 'WhatsApp booking', included: true },
            { name: 'Customer support', included: true },
          ],
        },
        pro: {
          name: 'Pro Plan',
          price: 999,
          period: 'year',
          features: [
            { name: 'Unlimited services', included: true },
            { name: 'Advanced analytics', included: true },
            { name: 'Custom branding', included: true },
            { name: 'Remove platform ads', included: true },
            { name: 'Priority support', included: true },
            { name: 'Custom domain ready', included: true },
          ],
        },
      };

      res.json({
        success: true,
        data: { plans },
      });
    } catch (error) {
      next(error);
    }
  },
};

export default subscriptionController;
