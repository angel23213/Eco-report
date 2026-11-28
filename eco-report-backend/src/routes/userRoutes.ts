// src/routes/userRoutes.ts
import { Router } from 'express';
import {
  listarGestores,
  promoverAGestorPorCorreo,
  quitarGestorACiudadano,
} from '../controllers/userController';
import { protegerRuta, permitirRoles } from '../middlewares/authMiddleware';

const router = Router();

router.get('/gestores', protegerRuta, permitirRoles('Administrador'), listarGestores);
router.post('/gestores', protegerRuta, permitirRoles('Administrador'), promoverAGestorPorCorreo);
router.patch(
  '/gestores/:id/ciudadano',
  protegerRuta,
  permitirRoles('Administrador'),
  quitarGestorACiudadano
);

export default router;