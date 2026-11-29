import { verifyAccessToken } from '../utils/jwtUtils.js';
import { isAccessTokenBlacklisted } from '../config/redis.js';

/**
 * Authentication Middleware:
 * Validates Bearer JWT signature, expiry, and checks Redis revocation blocklist.
 */
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    if (decoded.jti && (await isAccessTokenBlacklisted(decoded.jti))) {
      return res.status(401).json({ error: 'Session revoked. Please sign in again.' });
    }

    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role,
      jti: decoded.jti,
      exp: decoded.exp,
    };

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired access token.' });
  }
}

/**
 * Role-Based Authorization (RBAC) Middleware:
 * Restricts routes to specific roles (e.g., authorize('ADMIN')).
 */
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden. Requires role: ${allowedRoles.join(' or ')}.`,
      });
    }
    next();
  };
}
