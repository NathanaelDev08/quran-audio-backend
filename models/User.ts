import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  fullName: string;
  email: string;
  password: string;
  avatar?: string;
  isPremium: boolean;
  plan: 'free' | 'monthly' | 'yearly';
  planExpiresAt?: Date;
  favorites: mongoose.Types.ObjectId[];
  downloads: mongoose.Types.ObjectId[];
  listeningHistory: {
    precheId: mongoose.Types.ObjectId;
    listenedAt: Date;
    duration: number;
  }[];
  dailyListens: number;
  lastListenReset: Date;
  createdAt: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  avatar: { type: String, default: '' },
  isPremium: { type: Boolean, default: false },
  plan: { type: String, enum: ['free', 'monthly', 'yearly'], default: 'free' },
  planExpiresAt: { type: Date },
  favorites: [{ type: Schema.Types.ObjectId, ref: 'Preche' }],
  downloads: [{ type: Schema.Types.ObjectId, ref: 'Preche' }],
  listeningHistory: [{
    precheId: { type: Schema.Types.ObjectId, ref: 'Preche' },
    listenedAt: { type: Date, default: Date.now },
    duration: { type: Number, default: 0 },
  }],
  dailyListens: { type: Number, default: 0 },
  lastListenReset: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function(enteredPassword: string): Promise<boolean> {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model<IUser>('User', userSchema);
