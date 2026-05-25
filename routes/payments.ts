import express from 'express';
import { initiatePayment, getPaymentHistory, paymentWebhook } from '../controllers/paymentController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.post('/initiate', protect, initiatePayment);
router.get('/history', protect, getPaymentHistory);
router.post('/webhook', paymentWebhook);

export default router;
