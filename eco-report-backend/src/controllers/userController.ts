import { Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middlewares/authMiddleware';

// Lista únicamente cuentas con rol Gestor
export const listarGestores = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const gestores = await User.find({ rol: 'Gestor' }, '_id nombre correo rol createdAt').sort({
      nombre: 1,
    });
    res.json({ gestores });
  } catch (error) {
    console.error('Error al listar gestores:', error);
    res.status(500).json({ message: 'Error interno al obtener los gestores' });
  }
};

// Asigna el rol de Gestor buscando por correo electrónico
export const promoverAGestorPorCorreo = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const correoNormalizado = String(req.body?.correo || '')
      .trim()
      .toLowerCase();

    if (!correoNormalizado) {
      res.status(400).json({ message: 'Ingresa un correo electrónico válido' });
      return;
    }

    const usuario = await User.findOne({ correo: correoNormalizado });

    if (!usuario) {
      res.status(404).json({ message: 'No existe una cuenta registrada con ese correo' });
      return;
    }

    if (usuario.rol === 'Administrador') {
      res.status(400).json({ message: 'Esa cuenta ya tiene rol de Administrador' });
      return;
    }

    usuario.rol = 'Gestor';
    await usuario.save();

    res.json({
      message: `${usuario.nombre} ahora es Gestor`,
      gestor: {
        _id: usuario._id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    console.error('Error al asignar rol de gestor:', error);
    res.status(500).json({ message: 'Error interno al asignar el rol de gestor' });
  }
};

// Quita el rol de Gestor y lo devuelve a Ciudadano (nunca permite modificar Administrador)
export const quitarGestorACiudadano = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const usuario = await User.findById(id);

    if (!usuario) {
      res.status(404).json({ message: 'Usuario no encontrado' });
      return;
    }

    if (usuario.rol === 'Administrador') {
      res.status(403).json({ message: 'No se puede modificar el rol de un Administrador' });
      return;
    }

    usuario.rol = 'Ciudadano';
    await usuario.save();

    res.json({
      message: `${usuario.nombre} regresó al rol Ciudadano`,
      usuario: {
        _id: usuario._id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    console.error('Error al cambiar gestor a ciudadano:', error);
    res.status(500).json({ message: 'Error interno al actualizar el rol' });
  }
};