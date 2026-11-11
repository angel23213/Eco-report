import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  nombre: string;
  correo: string;
  password: string;
  rol: 'Administrador' | 'Gestor';
}

const UserSchema = new Schema<IUser>(
  {
    nombre: { type: String, required: true, trim: true },
    correo: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    rol: {
      type: String,
      enum: ['Administrador', 'Gestor'],
      default: 'Gestor'
    }
  },
  { timestamps: true }
);

export default model<IUser>('User', UserSchema);