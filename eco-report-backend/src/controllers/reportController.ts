import { Request, Response } from 'express';
import Report from '../models/Report';

export const createReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tipo_dano, descripcion, latitud, longitud } = req.body;

    if (!req.file) {
      res.status(400).json({ success: false, message: 'Es obligatorio adjuntar una fotografía como evidencia' });
      return;
    }

    if (!tipo_dano || !latitud || !longitud) {
      res.status(400).json({ success: false, message: 'Faltan campos requeridos (tipo_dano, latitud, longitud)' });
      return;
    }

    const newReport = new Report({
      tipo_dano,
      descripcion,
      imagen_url: `/uploads/${req.file.filename}`,
      ubicacion: {
        type: 'Point',
        coordinates: [parseFloat(longitud), parseFloat(latitud)]
      }
    });

    await newReport.save();

    res.status(201).json({ success: true, message: 'Reporte registrado exitosamente', data: newReport });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al guardar el reporte', error });
  }
};

export const syncReports = async (req: Request, res: Response): Promise<void> => {
  try {
    const reportsPayload = req.body.reportes;

    if (!Array.isArray(reportsPayload) || reportsPayload.length === 0) {
      res.status(400).json({ success: false, message: 'No se enviaron reportes para sincronizar' });
      return;
    }

    const insertedReports = [];

    for (const item of reportsPayload) {
      const syncedReport = new Report({
        tipo_dano: item.tipo_dano,
        descripcion: item.descripcion,
        imagen_url: item.imagen_url || '/uploads/default.jpg',
        ubicacion: {
          type: 'Point',
          coordinates: [parseFloat(item.longitud), parseFloat(item.latitud)]
        },
        fecha_creacion: item.fecha_hora ? new Date(item.fecha_hora) : new Date(),
        estado_sincronizacion: 'sincronizado'
      });

      await syncedReport.save();
      insertedReports.push({ id_local: item.id, id_remoto: syncedReport._id });
    }

    res.status(200).json({
      success: true,
      message: `${insertedReports.length} reportes sincronizados correctamente`,
      sincronizados: insertedReports
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al sincronizar paquete de reportes', error });
  }
};

export const getReports = async (req: Request, res: Response): Promise<void> => {
  try {
    const reports = await Report.find().populate('tipo_dano', 'nombre').sort({ fecha_creacion: -1 });
    res.status(200).json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener reportes', error });
  }
};

export const validateReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { estado_validacion } = req.body;

    if (!['validado', 'rechazado', 'pendiente'].includes(estado_validacion)) {
      res.status(400).json({ success: false, message: 'Estado de validación no válido' });
      return;
    }

    const updatedReport = await Report.findByIdAndUpdate(
      id,
      { estado_validacion },
      { new: true }
    );

    if (!updatedReport) {
      res.status(404).json({ success: false, message: 'Reporte no encontrado' });
      return;
    }

    res.status(200).json({ success: true, message: `Reporte actualizado a ${estado_validacion}`, data: updatedReport });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al actualizar reporte', error });
  }
};