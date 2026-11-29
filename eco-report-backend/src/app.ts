import express, { Application } from 'express';
import cors from 'cors';
import path from 'path';
import authRoutes from './routes/authRoutes';

import categoryRoutes from './routes/categoryRoutes';
import reportRoutes from './routes/reportRoutes';
import userRoutes from './routes/userRoutes';

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// La carpeta se resuelve desde la misma raíz donde multer guarda las fotos.
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));
app.use('/api/categories', categoryRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'API Eco Reporte funcionando' });
});

export default app;