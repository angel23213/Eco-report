import { Router } from 'express';
import { login, perfilActual, register } from '../controllers/authController';
import { protegerRuta } from '../middlewares/authMiddleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protegerRuta, perfilActual);

export default router;