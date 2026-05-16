import { verifyToken } from './authUtils.js';

/**
 * Express middleware to verify JWT and inject user data
 */
export const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1]; // "Bearer <token>"

    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }

    req.user = decoded; // { userId, partnerId }
    next();
};

/**
 * Verify that the requester is the user or their partner
 */
export const isUserOrPartner = (req, res, next) => {
    const userId = parseInt(req.params.userId);
    const { userId: tokenUserId, partnerId } = req.user;

    if (tokenUserId !== userId && partnerId !== userId) {
        return res.status(403).json({ error: 'Forbidden' });
    }

    next();
};

/**
 * Verify that the requester is the partner (not self)
 */
export const isPartner = (req, res, next) => {
    const targetUserId = parseInt(req.params.userId);
    const { userId: tokenUserId, partnerId } = req.user;

    if (tokenUserId === targetUserId) {
        return res.status(403).json({ error: 'Cannot perform action on own account' });
    }

    if (targetUserId !== partnerId) {
        return res.status(403).json({ error: 'Forbidden' });
    }

    next();
};

export default {
    authMiddleware,
    isUserOrPartner,
    isPartner,
};