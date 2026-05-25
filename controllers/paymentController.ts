import { Request, Response } from 'express';
import Transaction from '../models/Transaction';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

// @desc    Initiate payment
// @route   POST /api/payments/initiate
export const initiatePayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { plan, paymentMethod, currency } = req.body;
    const user = req.user!;

    const amounts: Record<string, number> = {
      monthly: currency === 'XOF' ? 3000 : 4.99,
      yearly: currency === 'XOF' ? 25000 : 49.99,
    };

    const amount = amounts[plan] || 3000;
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create transaction
    const transaction = await Transaction.create({
      user: user._id,
      amount,
      currency: currency || 'XOF',
      plan,
      paymentMethod,
      transactionId,
      status: 'pending',
    });

    // Here you would integrate with CinetPay, Flutterwave, or Stripe
    // For now, simulate a successful payment
    const paymentSuccess = true; // Replace with real payment gateway call

    if (paymentSuccess) {
      transaction.status = 'completed';
      await transaction.save();

      // Update user to premium
      const expiresAt = new Date();
      if (plan === 'monthly') expiresAt.setMonth(expiresAt.getMonth() + 1);
      if (plan === 'yearly') expiresAt.setFullYear(expiresAt.getFullYear() + 1);

      user.isPremium = true;
      user.plan = plan;
      user.planExpiresAt = expiresAt;
      await user.save();

      res.json({
        success: true,
        message: 'Paiement réussi ! Bienvenue sur Quran Audio Premium !',
        data: {
          transactionId: transaction.transactionId,
          amount: transaction.amount,
          currency: transaction.currency,
          plan: transaction.plan,
          expiresAt,
        },
      });
    } else {
      transaction.status = 'failed';
      await transaction.save();
      res.status(400).json({ success: false, message: 'Paiement échoué' });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get payment history
// @route   GET /api/payments/history
export const getPaymentHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const transactions = await Transaction.find({ user: req.user!._id })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: transactions.length, data: transactions });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Webhook for payment callbacks
// @route   POST /api/payments/webhook
export const paymentWebhook = async (req: Request, res: Response): Promise<void> => {
  try {
    const { transactionId, status } = req.body;

    const transaction = await Transaction.findOne({ transactionId });
    if (!transaction) {
      res.status(404).json({ success: false, message: 'Transaction non trouvée' });
      return;
    }

    transaction.status = status;
    transaction.paymentDetails = req.body;
    await transaction.save();

    if (status === 'completed') {
      const user = await User.findById(transaction.user);
      if (user) {
        user.isPremium = true;
        user.plan = transaction.plan;
        const expiresAt = new Date();
        if (transaction.plan === 'monthly') expiresAt.setMonth(expiresAt.getMonth() + 1);
        if (transaction.plan === 'yearly') expiresAt.setFullYear(expiresAt.getFullYear() + 1);
        user.planExpiresAt = expiresAt;
        await user.save();
      }
    }

    res.json({ success: true, message: 'Webhook reçu' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
