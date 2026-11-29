import prisma from '../config/db.js';
import { getCache, setCache, invalidateUserCache } from '../config/redis.js';

export async function getLists(req, res, next) {
  try {
    const cacheKey = `cache:user:${req.user.id}:lists`;
    const cached = await getCache(cacheKey);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ lists: cached });
    }

    const lists = await prisma.list.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'asc' },
    });

    await setCache(cacheKey, lists, 120);
    res.set('X-Cache', 'MISS');
    res.json({ lists });
  } catch (err) {
    next(err);
  }
}

export async function createList(req, res, next) {
  try {
    const { name, color } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ error: 'List name is required.' });
    }

    const list = await prisma.list.create({
      data: {
        name: name.trim(),
        color: color || '#6366f1',
        userId: req.user.id,
      },
    });

    await invalidateUserCache(req.user.id);
    res.status(201).json({ list });
  } catch (err) {
    next(err);
  }
}

export async function deleteList(req, res, next) {
  try {
    const existing = await prisma.list.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ error: 'List not found or access denied.' });
    }

    await prisma.list.delete({ where: { id: req.params.id } });
    await invalidateUserCache(req.user.id);
    res.json({ message: 'List deleted.' });
  } catch (err) {
    next(err);
  }
}
