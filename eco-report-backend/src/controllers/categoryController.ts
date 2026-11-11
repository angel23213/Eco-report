import { Request, Response } from 'express';
import Category from '../models/Category';

export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await Category.find({ activa: true }).sort({ nombre: 1 });
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al obtener categorías', error });
  }
};

export const seedCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const initialCategories = [
      { nombre: 'Baches en calles o carreteras', descripcion: 'Daños en la carpeta asfáltica o empedrado' },
      { nombre: 'Alumbrado público dañado o fuera de servicio', descripcion: 'Luminarias apagadas, rotas o en mal estado' },
      { nombre: 'Banquetas o guarniciones dañadas', descripcion: 'Deterioro en aceras o banquetas peatonales' },
      { nombre: 'Alcantarillas abiertas, rejillas dañadas o drenajes tapados', descripcion: 'Problemas en coladeras y desagües' },
      { nombre: 'Señalización vial pública dañada', descripcion: 'Señales de tránsito o semáforos fuera de servicio' }
    ];

    for (const cat of initialCategories) {
      await Category.updateOne({ nombre: cat.nombre }, cat, { upsert: true });
    }

    res.status(200).json({ success: true, message: 'Catálogo de daños inicializado correctamente' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al inicializar catálogo', error });
  }
};