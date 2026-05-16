import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRY = '7d';

/**
 * Hash password
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 */
export const hashPassword = async (password) => {
    return bcryptjs.hash(password, 10);
};

/**
 * Compare password with hash
 * @param {string} password - Plain text password
 * @param {string} hash - Password hash
 * @returns {Promise<boolean>} True if password matches
 */
export const comparePassword = async (password, hash) => {
    return bcryptjs.compare(password, hash);
};

/**
 * Generate JWT token
 * @param {number} userId - User ID
 * @param {number} partnerId - Partner ID
 * @returns {string} JWT token
 */
export const generateToken = (userId, partnerId) => {
    return jwt.sign(
        { userId, partnerId },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRY }
    );
};

/**
 * Verify JWT token
 * @param {string} token - JWT token
 * @returns {Object} Decoded token or null if invalid
 */
export const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return null;
    }
};

export default {
    hashPassword,
    comparePassword,
    generateToken,
    verifyToken,
};