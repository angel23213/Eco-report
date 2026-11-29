import { Schema, model, Document } from "mongoose";

export type RolUsuario = "Administrador" | "Gestor" | "Ciudadano";

export interface IUser extends Document {
  nombre: string;
  correo: string;
  password: string;
  rol: RolUsuario;
}

const UserSchema = new Schema<IUser>(
  {
    nombre: { type: String, required: true, trim: true },
    correo: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    rol: {
      type: String,
      enum: ["Administrador", "Gestor", "Ciudadano"],
      default: "Ciudadano",
    },
  },
  { timestamps: true },
);

export default model<IUser>("User", UserSchema);
