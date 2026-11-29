import prisma from '../config/db.js';
import { getCache, setCache, invalidateUserCache } from '../config/redis.js';

function getNextRecurrenceDate(dateObj, rule) {
  const base = dateObj ? new Date(dateObj) : new Date();
  if (rule === 'daily') base.setDate(base.getDate() + 1);
  if (rule === 'weekly') base.setDate(base.getDate() + 7);
  if (rule === 'monthly') base.setMonth(base.getMonth() + 1);
  return base;
}

export async function getTasks(req, res, next) {
  try {
    const cacheKey = `cache:user:${req.user.id}:tasks:all`;
    const cached = await getCache(cacheKey);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ tasks: cached });
    }

    const tasks = await prisma.task.findMany({
      where: { userId: req.user.id },
      include: { subtasks: true },
      orderBy: { createdAt: 'desc' },
    });

    await setCache(cacheKey, tasks, 60);
    res.set('X-Cache', 'MISS');
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const {
      title,
      description,
      priority,
      listId,
      dueDate,
      recurrence,
      tags,
      subtasks,
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ error: 'Task title is required.' });
    }

    // Verify list belongs to user if provided
    if (listId) {
      const list = await prisma.list.findUnique({ where: { id: listId } });
      if (!list || list.userId !== req.user.id) {
        return res.status(403).json({ error: 'Invalid or unauthorized project list.' });
      }
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        priority: priority || 'medium',
        listId: listId || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        recurrence: recurrence || 'none',
        tags: Array.isArray(tags) ? tags : [],
        userId: req.user.id,
        subtasks: {
          create: (subtasks || []).map((s) => ({
            title: s.title,
            completed: !!s.completed,
          })),
        },
      },
      include: { subtasks: true },
    });

    await invalidateUserCache(req.user.id);
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const existing = await prisma.task.findUnique({
      where: { id: req.params.id },
      include: { subtasks: true },
    });

    // Ownership authorization check
    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ error: 'Task not found or unauthorized.' });
    }

    const {
      title,
      description,
      priority,
      status,
      listId,
      dueDate,
      recurrence,
      tags,
      completed,
      deletedAt,
      subtasks,
    } = req.body;

    const updated = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...(title !== undefined ? { title: title.trim() } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(priority !== undefined ? { priority } : {}),
        ...(status !== undefined ? { status } : {}),
        ...(listId !== undefined ? { listId: listId || null } : {}),
        ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {}),
        ...(recurrence !== undefined ? { recurrence } : {}),
        ...(tags !== undefined ? { tags } : {}),
        ...(completed !== undefined ? { completed } : {}),
        ...(deletedAt !== undefined ? { deletedAt: deletedAt ? new Date(deletedAt) : null } : {}),
        ...(subtasks !== undefined
          ? {
              subtasks: {
                deleteMany: {},
                create: subtasks.map((s) => ({
                  title: s.title,
                  completed: !!s.completed,
                })),
              },
            }
          : {}),
      },
      include: { subtasks: true },
    });

    // If newly completed & recurring, auto-spawn next occurrence
    if (completed === true && !existing.completed && updated.recurrence !== 'none') {
      await prisma.task.create({
        data: {
          title: updated.title,
          description: updated.description,
          priority: updated.priority,
          status: 'todo',
          listId: updated.listId,
          dueDate: getNextRecurrenceDate(updated.dueDate, updated.recurrence),
          recurrence: updated.recurrence,
          tags: updated.tags,
          userId: req.user.id,
          subtasks: {
            create: updated.subtasks.map((s) => ({
              title: s.title,
              completed: false,
            })),
          },
        },
      });
    }

    await invalidateUserCache(req.user.id);
    res.json({ task: updated });
  } catch (err) {
    next(err);
  }
}

export async function toggleSubtask(req, res, next) {
  try {
    const task = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!task || task.userId !== req.user.id) {
      return res.status(404).json({ error: 'Task not found or unauthorized.' });
    }

    const subtask = await prisma.subtask.findUnique({ where: { id: req.params.subtaskId } });
    if (!subtask || subtask.taskId !== task.id) {
      return res.status(404).json({ error: 'Subtask not found.' });
    }

    const updatedSub = await prisma.subtask.update({
      where: { id: subtask.id },
      data: { completed: !subtask.completed },
    });

    await invalidateUserCache(req.user.id);
    res.json({ subtask: updatedSub });
  } catch (err) {
    next(err);
  }
}

export async function permanentDeleteTask(req, res, next) {
  try {
    const existing = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ error: 'Task not found or unauthorized.' });
    }

    await prisma.task.delete({ where: { id: req.params.id } });
    await invalidateUserCache(req.user.id);
    res.json({ message: 'Task permanently deleted.' });
  } catch (err) {
    next(err);
  }
}
