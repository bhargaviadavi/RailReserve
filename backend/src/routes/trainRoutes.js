import { Router } from 'express';
import {
  createTrain,
  deleteTrain,
  getTrainById,
  getTrains,
  updateTrain,
} from '../controllers/trainController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getTrains);
router.get('/:id', getTrainById);
router.post('/', protect, authorizeRoles('admin'), createTrain);
router.put('/:id', protect, authorizeRoles('admin'), updateTrain);
router.delete('/:id', protect, authorizeRoles('admin'), deleteTrain);

export default router;
