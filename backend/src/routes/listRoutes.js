import { Router } from 'express';
import { getLists, createList, deleteList } from '../controllers/listController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);
router.get('/', getLists);
router.post('/', createList);
router.delete('/:id', deleteList);

export default router;
