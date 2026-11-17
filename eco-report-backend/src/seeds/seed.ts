import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import Category from '../models/Category';
import User from '../models/User';

const categoriasOficiales = [
  { nombre: 'Baches y daños en calles o carreteras', descripcion: 'Deterioro en pavimento o asfalto' },
  { nombre: 'Alumbrado público dañado o fuera de servicio', descripcion: 'Luminarias apagadas o rotas' },
  { nombre: 'Banquetas o guarniciones dañadas', descripcion: 'Grietas o hundimientos en paso peatonal' },
  { nombre: 'Alcantarillas abiertas, rejillas dañadas o drenajes tapados', descripcion: 'Riesgo en drenaje pluvial' },
  { nombre: 'Señalización vial pública dañada', descripcion: 'Señales de tránsito caídas o ilegibles' }
];

async function probarBaseDeDatos() {
  try {
    // Reutilizamos la misma conexión que ya funciona en tu servidor
    await connectDB();

    // 1. Insertar categorías (Crea la colección 'categories')
    for (const cat of categoriasOficiales) {
      await Category.updateOne({ nombre: cat.nombre }, { $setOnInsert: cat }, { upsert: true });
    }
    const categoriaEjemplo = await Category.findOne();
    console.log('✅ Categorías creadas. ID de prueba para reportes:', categoriaEjemplo?._id);

    // 2. Insertar usuario de prueba (Crea la colección 'users')
    await User.updateOne(
      { correo: 'gestor@ecoreporte.com' },
      {
        $setOnInsert: {
          nombre: 'Gestor Prueba',
          correo: 'gestor@ecoreporte.com',
          password: 'password_encriptado_prueba',
          rol: 'Gestor'
        }
      },
      { upsert: true }
    );
    console.log('✅ Usuario Gestor creado.');

  } catch (error) {
    console.error('🔴 Error al insertar datos:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

probarBaseDeDatos();