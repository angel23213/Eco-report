import { Schema, model, Document } from 'mongoose';

export interface ICategory extends Document {
  nombre: string;
  descripcion?: string;
  activa: boolean;
}

const CategorySchema = new Schema<ICategory>(
  {
    nombre: { type: String, required: true, unique: true, trim: true },
    descripcion: { type: String, trim: true },
    activa: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default model<ICategory>('Category', CategorySchema);