const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Progress = require('../models/Progress');
const authMiddleware = require('../middleware/auth');

// Subscription plans configuration
const SUBSCRIPTION_PLANS = {
  free: {
    name: 'Free',
    price: 0,
    aiQuestions: 2,
    durationDays: null
  },
  monthly: {
    name: 'Monthly',
    price: 4.99,
    aiQuestions: -1, // Unlimited
    durationDays: 30
  },
  yearly: {
    name: 'Yearly',
    price: 39.99,
    aiQuestions: -1, // Unlimited
    durationDays: 365
  }
};

// GET /api/subscription/plans - Get available subscription plans
router.get('/plans', (req, res) => {
  try {
    const plans = Object.entries(SUBSCRIPTION_PLANS).map(([key, value]) => ({
      id: key,
      ...value
    }));

    res.json({
      success: true,
      data: plans,
      message: 'Available subscription plans retrieved successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

// POST /api/subscription/check - Check user's premium status
router.post('/check', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if subscription has expired
    let isActive = user.isPremium;
    if (isActive && user.premiumExpiry) {
      isActive = new Date(user.premiumExpiry) > new Date();
      
      // Update user if subscription expired
      if (!isActive) {
        await User.findByIdAndUpdate(req.userId, {
          isPremium: false,
          subscriptionPlan: 'free'
        });
      }
    }

    // Get user's AI questions usage from Progress collection
    const progressCount = await Progress.countDocuments({
      userId: req.userId
    });

    res.json({
      success: true,
      data: {
        userId: user._id,
        email: user.email,
        isPremium: isActive,
        currentPlan: user.subscriptionPlan || 'free',
        expiryDate: user.premiumExpiry ? user.premiumExpiry.getTime() : null,
        aiQuestionsUsed: progressCount,
        aiQuestionsLimit: isActive ? -1 : 2,
        daysRemaining: user.premiumExpiry ? 
          Math.ceil((new Date(user.premiumExpiry) - new Date()) / (1000 * 60 * 60 * 24)) : 0
      },
      message: 'Subscription status retrieved successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

// POST /api/subscription/subscribe - Create subscription
router.post('/subscribe', authMiddleware, async (req, res) => {
  try {
    const { planId } = req.body;

    // Validate input
    if (!planId) {
      return res.status(400).json({
        success: false,
        message: 'Plan ID is required'
      });
    }

    if (!SUBSCRIPTION_PLANS[planId]) {
      return res.status(400).json({
        success: false,
        message: `Invalid plan ID. Valid plans are: ${Object.keys(SUBSCRIPTION_PLANS).join(', ')}`
      });
    }

    const plan = SUBSCRIPTION_PLANS[planId];
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Calculate expiry date
    let expiryDate = null;
    if (plan.durationDays) {
      expiryDate = new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000);
    }

    // Update user subscription
    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      {
        isPremium: planId !== 'free',
        subscriptionPlan: planId,
        premiumExpiry: expiryDate,
        updatedAt: new Date()
      },
      { new: true }
    );

    res.json({
      success: true,
      message: `Successfully subscribed to ${plan.name} plan`,
      data: {
        userId: updatedUser._id,
        email: updatedUser.email,
        plan: planId,
        planName: plan.name,
        price: plan.price,
        aiQuestionsLimit: plan.aiQuestions,
        expiryDate: expiryDate ? expiryDate.getTime() : null,
        durationDays: plan.durationDays,
        activatedAt: new Date().getTime()
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

// POST /api/subscription/validate - Validate purchase
router.post('/validate', authMiddleware, async (req, res) => {
  try {
    const { planId, purchaseToken, productId } = req.body;

    // Validate input
    if (!planId) {
      return res.status(400).json({
        success: false,
        message: 'Plan ID is required'
      });
    }

    if (!SUBSCRIPTION_PLANS[planId]) {
      return res.status(400).json({
        success: false,
        message: `Invalid plan ID. Valid plans are: ${Object.keys(SUBSCRIPTION_PLANS).join(', ')}`
      });
    }

    // Validate purchase token (in production, verify with Google Play or payment provider)
    if (!purchaseToken && planId !== 'free') {
      return res.status(400).json({
        success: false,
        message: 'Purchase token is required for paid plans'
      });
    }

    const plan = SUBSCRIPTION_PLANS[planId];
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // TODO: In production, verify purchase token with Google Play Billing or Stripe
    // For now, we trust the token if provided
    const isValidPurchase = planId === 'free' || !!purchaseToken;

    if (!isValidPurchase) {
      return res.status(400).json({
        success: false,
        message: 'Purchase validation failed'
      });
    }

    // Calculate expiry date
    let expiryDate = null;
    if (plan.durationDays) {
      expiryDate = new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000);
    }

    // Update user subscription
    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      {
        isPremium: planId !== 'free',
        subscriptionPlan: planId,
        premiumExpiry: expiryDate,
        updatedAt: new Date()
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Purchase validated and subscription activated',
      data: {
        userId: updatedUser._id,
        email: updatedUser.email,
        plan: planId,
        planName: plan.name,
        price: plan.price,
        purchaseToken: purchaseToken ? '***' : null,
        productId: productId || null,
        aiQuestionsLimit: plan.aiQuestions,
        expiryDate: expiryDate ? expiryDate.getTime() : null,
        durationDays: plan.durationDays,
        validatedAt: new Date().getTime()
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

// GET /api/subscription/status - Get subscription status (kept for backwards compatibility)
router.get('/status', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      data: {
        userId: user._id,
        isPremium: user.isPremium,
        expiryDate: user.premiumExpiry ? user.premiumExpiry.getTime() : null,
        plan: user.subscriptionPlan
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/subscription/validate-purchase - Legacy endpoint for Google Play Billing
router.post('/validate-purchase', authMiddleware, async (req, res) => {
  try {
    const { productId, purchaseToken } = req.body;

    // Map Google Play product IDs to plans
    const productToPlan = {
      'monthly_subscription': 'monthly',
      'yearly_subscription': 'yearly'
    };

    const planId = productToPlan[productId] || 'monthly';

    if (!SUBSCRIPTION_PLANS[planId]) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    const plan = SUBSCRIPTION_PLANS[planId];
    const expiryDate = new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000);

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        isPremium: true,
        subscriptionPlan: planId,
        premiumExpiry: expiryDate,
        updatedAt: new Date()
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Subscription activated',
      data: {
        userId: user._id,
        plan: planId,
        planName: plan.name,
        expiryDate: expiryDate ? expiryDate.getTime() : null,
        isPremium: true
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
