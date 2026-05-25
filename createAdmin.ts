import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User';

dotenv.config();

const createAdmin = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/quran_audio');
  
  const admin = await User.create({
    fullName: 'Admin Quran Audio',
    email: 'admin@quranaudio.com',
    password: 'Admin2024!',
    isPremium: true,
    plan: 'yearly',
  });
  
  console.log('✅ Admin créé:', admin.email);
  process.exit(0);
};

createAdmin();
