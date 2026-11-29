import prisma from '../config/db.js';
import { redis } from '../config/redis.js';

/**
 * RBAC Protected Admin Controller (Role: ADMIN only)
 */
export async function getSystemStats(req, res, next) {
  try {
    const [totalUsers, totalTasks, completedTasks, users] = await Promise.all([
      prisma.user.count(),
      prisma.task.count({ where: { deletedAt: null } }),
      prisma.task.count({ where: { deletedAt: null, completed: true } }),
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          _count: { select: { tasks: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    res.json({
      stats: {
        totalUsers,
        totalTasks,
        completedTasks,
        redisStatus: redis.status,
      },
      users,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body;
    if (!['USER', 'ADMIN'].includes(role)) {
      return res.status(400).json({ error: 'Role must be USER or ADMIN.' });
    }

    const updated = await prisma.user.update({
      where: { id: req.params.userId },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });

    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
}
