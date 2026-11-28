import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { connectDB } from '../config/db';
import Category from '../models/Category';
import User from '../models/User';

const categoriasOficiales = [
  { nombre: 'Baches y daños en calles o carreteras', descripcion: 'Deterioro en pavimento o asfalto' },
  { nombre: 'Alumbrado público dañado o fuera de servicio', descripcion: 'Luminarias apagadas o rotas' },
  { nombre: 'Banquetas o guarniciones dañadas', descripcion: 'Grietas o hundimientos en paso peatonal' },
  { nombre: 'Alcantarillas abiertas, rejillas dañadas o drenajes tapados', descripcion: 'Riesgo en drenaje pluvial' },
  { nombre: 'Señalización vial pública dañada', descripcion: 'Señales de tránsito caídas o ilegibles' },
];

async function probarBaseDeDatos() {
  try {
    await connectDB();

    for (const cat of categoriasOficiales) {
      await Category.updateOne({ nombre: cat.nombre }, { $setOnInsert: cat }, { upsert: true });
    }
    const categoriaEjemplo = await Category.findOne();
    console.log('✅ Categorías creadas. ID de prueba para reportes:', categoriaEjemplo?._id);

    const adminPasswordHash = await bcrypt.hash('Admin1234', 10);
    await User.updateOne(
      { correo: 'admin@ecoreporte.com' },
      {
        $setOnInsert: {
          nombre: 'Administrador General',
          correo: 'admin@ecoreporte.com',
          password: adminPasswordHash,
          rol: 'Administrador',
        },
      },
      { upsert: true }
    );

    const gestorPasswordHash = await bcrypt.hash('Gestor1234', 10);
    await User.updateOne(
      { correo: 'gestor@ecoreporte.com' },
      {
        $setOnInsert: {
          nombre: 'Gestor de Campo',
          correo: 'gestor@ecoreporte.com',
          password: gestorPasswordHash,
          rol: 'Gestor',
        },
      },
      { upsert: true }
    );

    console.log('✅ Usuarios Admin y Gestor listos.');
  } catch (error) {
    console.error('🔴 Error al insertar datos:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

probarBaseDeDatos();