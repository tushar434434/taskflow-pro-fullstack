import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} from '../utils/jwtUtils.js';
import { blacklistAccessToken } from '../config/redis.js';

const DEFAULT_PROJECT_LISTS = [
  { name: 'Engineering', color: '#6366f1' },
  { name: 'Personal', color: '#10b981' },
  { name: 'Product & Design', color: '#f59e0b' },
];

async function issueAuthTokens(user) {
  const { token: accessToken } = signAccessToken(user);
  const refreshToken = signRefreshToken(user.id);

  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(refreshToken),
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { accessToken, refreshToken };
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({
        error: 'Name, valid email, and password (min 6 chars) are required.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // First registered user is promoted to ADMIN so RBAC admin features can be tested immediately
    const userCount = await prisma.user.count();
    const assignedRole = userCount === 0 ? 'ADMIN' : 'USER';

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: assignedRole,
        lists: {
          create: DEFAULT_PROJECT_LISTS,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        timezone: true,
        createdAt: true,
      },
    });

    const tokens = await issueAuthTokens(user);
    res.status(201).json({ user, ...tokens });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userRecord = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!userRecord) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, userRecord.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const { passwordHash: _, ...user } = userRecord;
    const tokens = await issueAuthTokens(user);
    res.json({ user, ...tokens });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token is required.' });
    }

    const decoded = verifyRefreshToken(refreshToken);
    const tokenHash = hashToken(refreshToken);

    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      return res.status(401).json({ error: 'Refresh token expired or revoked.' });
    }

    // Rotate refresh token: revoke old one and issue new pair
    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revoked: true },
    });

    const { passwordHash: _, ...safeUser } = stored.user;
    const tokens = await issueAuthTokens(safeUser);
    res.json({ user: safeUser, ...tokens });
  } catch (err) {
    return res.status(401).json({ error: 'Invalid refresh token.' });
  }
}

export async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;

    // 1. Blacklist current access token in Redis until expiration
    if (req.user?.jti && req.user?.exp) {
      const remainingSeconds = req.user.exp - Math.floor(Date.now() / 1000);
      await blacklistAccessToken(req.user.jti, remainingSeconds);
    }

    // 2. Revoke refresh token in PostgreSQL
    if (refreshToken) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(refreshToken) },
        data: { revoked: true },
      });
    }

    res.json({ message: 'Logged out and tokens revoked successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        timezone: true,
        createdAt: true,
      },
    });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, timezone } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name ? { name: name.trim() } : {}),
        ...(timezone ? { timezone } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        timezone: true,
        createdAt: true,
      },
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}
