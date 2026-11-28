import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { AuthRequest } from '../middlewares/authMiddleware';

export type RolUsuario = 'Administrador' | 'Gestor' | 'Ciudadano';

const ROLES_VALIDOS: RolUsuario[] = ['Administrador', 'Gestor', 'Ciudadano'];

function resolverRol(rolRaw: unknown): RolUsuario {
  if (typeof rolRaw === 'string' && ROLES_VALIDOS.includes(rolRaw as RolUsuario)) {
    return rolRaw as RolUsuario;
  }
  return 'Ciudadano';
}

function firmarToken(userId: string, rol: RolUsuario, secret: string): string {
  return jwt.sign(
    { id: userId, rol },
    secret,
    { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'] }
  );
}

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nombre, correo, password } = req.body;

    if (!nombre || !correo || !password) {
      res.status(400).json({ message: 'Nombre, correo y contraseña requeridos' });
      return;
    }

    const nombreLimpio = String(nombre).trim();
    const correoLimpio = String(correo).toLowerCase().trim();
    const passwordPlano = String(password);

    if (!nombreLimpio || !correoLimpio) {
      res.status(400).json({ message: 'Nombre y correo no pueden estar vacíos' });
      return;
    }

    if (passwordPlano.length < 6) {
      res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' });
      return;
    }

    const existe = await User.findOne({ correo: correoLimpio });
    if (existe) {
      res.status(409).json({ message: 'Ya existe una cuenta registrada con ese correo' });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      res.status(500).json({ message: 'JWT_SECRET no configurado en el servidor' });
      return;
    }

    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
    const passwordHash = await bcrypt.hash(passwordPlano, saltRounds);

    // Siempre asigna 'Ciudadano' en registro público (ignora req.body.rol)
    const nuevoUsuario = await User.create({
      nombre: nombreLimpio,
      correo: correoLimpio,
      password: passwordHash,
      rol: 'Ciudadano',
    });

    const rol: RolUsuario = 'Ciudadano';
    const id = nuevoUsuario._id.toString();
    const token = firmarToken(id, rol, secret);

    res.status(201).json({
      message: 'Cuenta ciudadana creada correctamente',
      token,
      usuario: {
        id,
        nombre: nuevoUsuario.nombre,
        correo: nuevoUsuario.correo,
        rol,
      },
    });
  } catch (error) {
    console.error('Error en register:', error);
    res.status(500).json({
      message: 'Error interno al registrar usuario',
      detalle: error instanceof Error ? error.message : String(error),
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      res.status(400).json({ message: 'Correo y contraseña requeridos' });
      return;
    }

    const user = await User.findOne({ correo: String(correo).toLowerCase().trim() });
    if (!user) {
      res.status(401).json({ message: 'Credenciales inválidas' });
      return;
    }

    const passwordValido = await bcrypt.compare(String(password), (user as any).password);
    if (!passwordValido) {
      res.status(401).json({ message: 'Credenciales inválidas' });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      res.status(500).json({ message: 'JWT_SECRET no configurado en el servidor' });
      return;
    }

    const rol = resolverRol((user as any).rol);
    const id = user._id.toString();
    const token = firmarToken(id, rol, secret);

    res.json({
      token,
      usuario: {
        id,
        nombre: (user as any).nombre,
        correo: (user as any).correo,
        rol,
      },
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      message: 'Error interno al iniciar sesión',
      detalle: error instanceof Error ? error.message : String(error),
    });
  }
};

export const perfilActual = async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({ usuario: req.usuario });
};