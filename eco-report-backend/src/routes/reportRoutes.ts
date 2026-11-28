import { Router } from 'express';
import { createReport, syncReports, getReports, validateReport } from '../controllers/reportController';
import { upload } from '../middlewares/upload';
import { protegerRuta, permitirRoles } from '../middlewares/authMiddleware';

const router = Router();

router.get('/', getReports);
router.post('/', upload.single('imagen'), createReport);
router.post('/sync', syncReports);

router.patch(
  '/:id/validate',
  protegerRuta,
  permitirRoles('Administrador', 'Gestor'),
  validateReport
);

export default router;