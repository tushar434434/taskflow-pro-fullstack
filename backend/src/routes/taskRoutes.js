import { Router } from 'express';
import {
  getTasks,
  createTask,
  updateTask,
  toggleSubtask,
  permanentDeleteTask,
} from '../controllers/taskController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);
router.get('/', getTasks);
router.post('/', createTask);
router.patch('/:id', updateTask);
router.patch('/:id/subtasks/:subtaskId/toggle', toggleSubtask);
router.delete('/:id', permanentDeleteTask);

export default router;
