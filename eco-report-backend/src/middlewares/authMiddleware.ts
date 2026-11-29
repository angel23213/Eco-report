import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

export interface JwtPayloadCustom {
  id: string;
  rol: 'Administrador' | 'Gestor' | 'Ciudadano';
}

export interface AuthRequest extends Request {
  usuario?: {
    id: string;
    nombre: string;
    correo: string;
    rol: 'Administrador' | 'Gestor' | 'Ciudadano';
  };
}

export const protegerRuta = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Token no proporcionado o formato inválido' });
      return;
    }

    const [, token] = authHeader.split(' ');
    if (!token) {
      res.status(401).json({ message: 'Token no proporcionado o formato inválido' });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      res.status(500).json({ message: 'JWT_SECRET no configurado en el servidor' });
      return;
    }

    const decoded = jwt.verify(token, secret) as unknown as JwtPayloadCustom;

    const userDoc = await User.findById(decoded.id).select('-password');

    if (!userDoc) {
      res.status(401).json({ message: 'Usuario no encontrado' });
      return;
    }

    req.usuario = {
      id: userDoc._id.toString(),
      nombre: (userDoc as any).nombre,
      correo: (userDoc as any).correo,
      rol: (userDoc as any).rol,
    };

    next();
  } catch {
    res.status(401).json({ message: 'Token inválido o expirado' });
  }
};

export const permitirRoles = (...rolesPermitidos: Array<'Administrador' | 'Gestor'>) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      res.status(403).json({ message: 'No tienes permisos para realizar esta acción' });
      return;
    }
    next();
  };
};