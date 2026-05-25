import mongoose, { Document, Schema } from 'mongoose';

export interface IPreche extends Document {
  title: string;
  description: string;
  predicateur: string;
  categorie: 'tawhid' | 'fiqh' | 'hadith' | 'sira' | 'akhlaq' | 'rappels' | 'jummah' | 'ramadan' | 'autres';
  audioUrl: string;
  audioPublicId: string;
  duration: number;
  fileSize: number;
  tags: string[];
  imageUrl?: string;
  nombreEcoutes: number;
  nombreFavoris: number;
  nombreTelechargements: number;
  estNouveau: boolean;
  estPublie: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const precheSchema = new Schema<IPreche>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  predicateur: { type: String, required: true },
  categorie: {
    type: String,
    enum: ['tawhid', 'fiqh', 'hadith', 'sira', 'akhlaq', 'rappels', 'jummah', 'ramadan', 'autres'],
    required: true,
  },
  audioUrl: { type: String, required: true },
  audioPublicId: { type: String, required: true },
  duration: { type: Number, required: true },
  fileSize: { type: Number, required: true },
  tags: [{ type: String }],
  imageUrl: { type: String },
  nombreEcoutes: { type: Number, default: 0 },
  nombreFavoris: { type: Number, default: 0 },
  nombreTelechargements: { type: Number, default: 0 },
  estNouveau: { type: Boolean, default: true },
  estPublie: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model<IPreche>('Preche', precheSchema);
