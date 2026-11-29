import { Schema, model, Document, Types } from 'mongoose';

export interface IReport extends Document {
  tipo_dano: Types.ObjectId;
  creado_por?: Types.ObjectId; // Ausente en reportes anteriores a esta actualización.
  id_local?: string;
  descripcion?: string;
  imagen_url: string;
  ubicacion: { type: 'Point'; coordinates: [number, number] };
  fecha_creacion: Date;
  estado_sincronizacion: string;
  estado_validacion: 'pendiente' | 'validado' | 'rechazado';
}

const ReportSchema = new Schema<IReport>(
  {
    tipo_dano: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    creado_por: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    id_local: { type: String, trim: true },
    descripcion: { type: String, trim: true },
    imagen_url: { type: String, required: true },
    ubicacion: {
      type: { type: String, enum: ['Point'], default: 'Point', required: true },
      coordinates: { type: [Number], required: true },
    },
    fecha_creacion: { type: Date, default: Date.now },
    estado_sincronizacion: { type: String, default: 'sincronizado' },
    estado_validacion: {
      type: String,
      enum: ['pendiente', 'validado', 'rechazado'],
      default: 'pendiente',
    },
  },
  { timestamps: true }
);

ReportSchema.index({ ubicacion: '2dsphere' });
// Reintentar una subida no debe generar dos reportes para el mismo usuario.
ReportSchema.index(
  { creado_por: 1, id_local: 1 },
  {
    unique: true,
    partialFilterExpression: {
      creado_por: { $type: 'objectId' },
      id_local: { $type: 'string' },
    },
  }
);

export default model<IReport>('Report', ReportSchema);
