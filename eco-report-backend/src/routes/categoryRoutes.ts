import { Router } from 'express';
import {
  getCategories,
  seedCategories,
  createCategory,
  updateCategory,
} from '../controllers/categoryController';
import { protegerRuta, permitirRoles } from '../middlewares/authMiddleware';

const router = Router();

router.get('/', getCategories);

router.post('/', protegerRuta, permitirRoles('Administrador'), createCategory);
router.put('/:id', protegerRuta, permitirRoles('Administrador'), updateCategory);

router.get('/seed', protegerRuta, permitirRoles('Administrador'), seedCategories);
router.post('/seed', protegerRuta, permitirRoles('Administrador'), seedCategories);

export default router;