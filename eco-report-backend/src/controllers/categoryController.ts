import { Request, Response } from 'express';
import Category from '../models/Category';

const CATEGORIAS_INICIALES = [
  { nombre: 'Residuos', descripcion: 'Acumulación de basura o residuos sólidos en vía pública' },
  { nombre: 'Áreas verdes', descripcion: 'Poda, árboles caídos o mantenimiento de parques' },
  { nombre: 'Agua y drenaje', descripcion: 'Fugas, encharcamientos o alcantarillas tapadas' },
  { nombre: 'Contaminación', descripcion: 'Quema de residuos, malos olores o descarga contaminante' },
];

export const getCategories = async (_req: Request, res: Response): Promise<void> => {
  try {
    const categorias = await Category.find().sort({ nombre: 1 });
    res.json({ categorias });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({ message: 'Error interno al obtener categorías' });
  }
};

export const seedCategories = async (_req: Request, res: Response): Promise<void> => {
  try {
    let creadas = 0;

    for (const item of CATEGORIAS_INICIALES) {
      const existe = await Category.findOne({
        nombre: { $regex: new RegExp(`^${item.nombre}$`, 'i') },
      });

      if (!existe) {
        await Category.create(item);
        creadas += 1;
      }
    }

    const categorias = await Category.find().sort({ nombre: 1 });
    res.json({
      message:
        creadas > 0
          ? `Se agregaron ${creadas} categoría(s) inicial(es)`
          : 'Las categorías iniciales ya estaban registradas',
      categorias,
    });
  } catch (error) {
    console.error('Error al sembrar categorías:', error);
    res.status(500).json({ message: 'Error interno al sembrar categorías' });
  }
};

export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nombre, descripcion } = req.body;

    if (!nombre || !String(nombre).trim()) {
      res.status(400).json({ message: 'El nombre de la categoría es requerido' });
      return;
    }

    const nombreLimpio = String(nombre).trim();
    const existente = await Category.findOne({
      nombre: { $regex: new RegExp(`^${nombreLimpio}$`, 'i') },
    });

    if (existente) {
      res.status(409).json({ message: 'Ya existe una categoría con ese nombre' });
      return;
    }

    const categoria = await Category.create({
      nombre: nombreLimpio,
      descripcion: descripcion ? String(descripcion).trim() : '',
    });

    res.status(201).json({
      message: 'Categoría creada correctamente',
      categoria,
    });
  } catch (error) {
    console.error('Error al crear categoría:', error);
    res.status(500).json({ message: 'Error interno al crear la categoría' });
  }
};

export const updateCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;

    if (!nombre || !String(nombre).trim()) {
      res.status(400).json({ message: 'El nombre de la categoría es requerido' });
      return;
    }

    const categoriaActualizada = await Category.findByIdAndUpdate(
      id,
      {
        nombre: String(nombre).trim(),
        descripcion: descripcion !== undefined ? String(descripcion).trim() : '',
      },
      { new: true, runValidators: true }
    );

    if (!categoriaActualizada) {
      res.status(404).json({ message: 'Categoría no encontrada' });
      return;
    }

    res.json({
      message: 'Categoría actualizada correctamente',
      categoria: categoriaActualizada,
    });
  } catch (error) {
    console.error('Error al actualizar categoría:', error);
    res.status(500).json({ message: 'Error interno al actualizar la categoría' });
  }
};