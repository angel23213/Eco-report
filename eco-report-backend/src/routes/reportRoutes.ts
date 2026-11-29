import { Router } from 'express';
import {
  createReport,
  getMyReports,
  getReports,
  getReportById,
  validateReport,
} from '../controllers/reportController';
import { upload } from '../middlewares/upload';
import { protegerRuta, permitirRoles } from '../middlewares/authMiddleware';

const router = Router();

router.use(protegerRuta);
router.get('/mis', getMyReports);
router.get('/', permitirRoles('Administrador', 'Gestor'), getReports);
router.post('/', upload.single('imagen'), createReport);
// La ruta anterior aceptaba cargas masivas sin verificar autoría ni fotografías.
router.post('/sync', (_req, res) => {
  res.status(410).json({ success: false, message: 'Utiliza POST /api/reports con fotografía y sesión' });
});
router.patch('/:id/validate', permitirRoles('Administrador', 'Gestor'), validateReport);
router.get('/:id', getReportById);

export default router;
