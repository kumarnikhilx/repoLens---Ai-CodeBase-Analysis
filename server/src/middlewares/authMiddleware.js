import jwt  from 'jsonwebtoken';
import User from '../models/User.js';

const extractUser = async (req) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    return await User.findById(decoded.id).select('-password');
  }
  return null;
};

// Validates token but does NOT throw error if missing (for anonymous access)
const optionalAuth = async (req, res, next) => {
  try {
    req.user = await extractUser(req);
    next();
  } catch (error) {
    // If token is invalid, just set user to null
    req.user = null;
    next();
  }
};

// Validates token and throws error if missing
const requireAuth = async (req, res, next) => {
  try {
    const user = await extractUser(req);
    if (!user) {
      return res.status(401).json({ error: 'Not authorized, no token' });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Not authorized, token failed' });
  }
};

export { optionalAuth, requireAuth };
