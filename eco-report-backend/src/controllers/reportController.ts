import fs from 'node:fs/promises';
import { Response } from 'express';
import { Types } from 'mongoose';
import Report from '../models/Report';
import Category from '../models/Category';
import { AuthRequest } from '../middlewares/authMiddleware';

function esPersonal(rol: string): boolean {
  return rol === 'Administrador' || rol === 'Gestor';
}

async function eliminarArchivoAdjunto(req: AuthRequest): Promise<void> {
  if (req.file?.path) await fs.unlink(req.file.path).catch(() => {});
}

function errorServidor(res: Response, contexto: string, error: unknown): void {
  console.error(contexto, error);
  res.status(500).json({ success: false, message: 'Error interno del servidor' });
}

export const createReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.usuario) {
      await eliminarArchivoAdjunto(req);
      res.status(401).json({ success: false, message: 'Inicia sesión para registrar reportes' });
      return;
    }

    const { tipo_dano, descripcion, latitud, longitud, fecha_creacion, id_local } = req.body;
    const propietarioId = req.usuario.id;
    const idLocal = typeof id_local === 'string' && id_local.trim() ? id_local.trim() : undefined;

    // Comprobar antes de validar la imagen: un reintento puede haber enviado el archivo otra vez.
    if (idLocal) {
      const existente = await Report.findOne({ creado_por: propietarioId, id_local: idLocal });
      if (existente) {
        await eliminarArchivoAdjunto(req);
        res.status(200).json({ success: true, message: 'Reporte ya recibido', data: existente });
        return;
      }
    }

    if (!req.file) {
      res.status(400).json({ success: false, message: 'Es obligatorio adjuntar una fotografía' });
      return;
    }
    if (!Types.ObjectId.isValid(String(tipo_dano ?? ''))) {
      await eliminarArchivoAdjunto(req);
      res.status(400).json({ success: false, message: 'La categoría no tiene un identificador válido' });
      return;
    }
    const categoria = await Category.exists({ _id: tipo_dano });
    if (!categoria) {
      await eliminarArchivoAdjunto(req);
      res.status(400).json({ success: false, message: 'La categoría no existe en el servidor' });
      return;
    }
    const lat = Number(latitud);
    const lng = Number(longitud);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      await eliminarArchivoAdjunto(req);
      res.status(400).json({ success: false, message: 'Coordenadas GPS inválidas' });
      return;
    }
    const fecha = fecha_creacion ? new Date(String(fecha_creacion)) : new Date();
    if (Number.isNaN(fecha.getTime())) {
      await eliminarArchivoAdjunto(req);
      res.status(400).json({ success: false, message: 'Fecha de creación inválida' });
      return;
    }

    const reporte = new Report({
      creado_por: propietarioId,
      id_local: idLocal,
      tipo_dano,
      descripcion: String(descripcion ?? '').trim(),
      imagen_url: `/uploads/${req.file.filename}`,
      ubicacion: { type: 'Point', coordinates: [lng, lat] },
      fecha_creacion: fecha,
      estado_sincronizacion: 'sincronizado',
    });
    await reporte.save();
    res.status(201).json({ success: true, message: 'Reporte registrado', data: reporte });
  } catch (error) {
    // Si dos reintentos simultáneos compiten, el índice único determina el ganador.
    if ((error as { code?: number })?.code === 11000 && req.usuario?.id && req.body.id_local) {
      const existente = await Report.findOne({
        creado_por: req.usuario.id,
        id_local: String(req.body.id_local),
      }).catch(() => null);
      if (existente) {
        await eliminarArchivoAdjunto(req);
        res.status(200).json({ success: true, message: 'Reporte ya recibido', data: existente });
        return;
      }
    }
    await eliminarArchivoAdjunto(req);
    errorServidor(res, 'Error al registrar reporte:', error);
  }
};

// El historial del usuario autenticado nunca devuelve reportes de otros usuarios.
export const getMyReports = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const reports = await Report.find({ creado_por: req.usuario!.id })
      .populate('tipo_dano', 'nombre')
      .sort({ fecha_creacion: -1 });
    res.json({ success: true, data: reports });
  } catch (error) {
    errorServidor(res, 'Error al consultar historial propio:', error);
  }
};

export const getReports = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const reports = await Report.find()
      .populate('tipo_dano', 'nombre')
      .sort({ fecha_creacion: -1 });
    res.json({ success: true, data: reports });
  } catch (error) {
    errorServidor(res, 'Error al consultar reportes de gestión:', error);
  }
};

export const getReportById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id || '');
    if (!Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: 'Identificador incorrecto' });
      return;
    }
    const report = await Report.findById(id).populate('tipo_dano', 'nombre');
    if (!report) {
      res.status(404).json({ success: false, message: 'Reporte no encontrado' });
      return;
    }
    const esPropio = report.creado_por?.toString() === req.usuario!.id;
    if (!esPropio && !esPersonal(req.usuario!.rol)) {
      res.status(403).json({ success: false, message: 'No tienes permiso para consultar este reporte' });
      return;
    }
    res.json({ success: true, data: report });
  } catch (error) {
    errorServidor(res, 'Error al consultar reporte:', error);
  }
};

export const validateReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id || '');
    if (!Types.ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: 'Identificador incorrecto' });
      return;
    }
    const { estado_validacion } = req.body;
    if (!['validado', 'rechazado', 'pendiente'].includes(estado_validacion)) {
      res.status(400).json({ success: false, message: 'Estado de validación inválido' });
      return;
    }
    const report = await Report.findByIdAndUpdate(id, { estado_validacion }, { new: true })
      .populate('tipo_dano', 'nombre');
    if (!report) {
      res.status(404).json({ success: false, message: 'Reporte no encontrado' });
      return;
    }
    res.json({ success: true, message: `Reporte actualizado a ${estado_validacion}`, data: report });
  } catch (error) {
    errorServidor(res, 'Error al validar reporte:', error);
  }
};
