import { Router } from 'express';
import { getSystemStats, updateUserRole } from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// Enforces both JWT Authentication AND RBAC ADMIN Authorization
router.use(authenticate, authorize('ADMIN'));

router.get('/stats', getSystemStats);
router.patch('/users/:userId/role', updateUserRole);

export default router;
