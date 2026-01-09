import jwt from 'jsonwebtoken';
import config from '../config/env.js';

export const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, type: 'user' },
    config.jwt.secret,
    { expiresIn: config.jwt.accessExpiry }
  );
  
  const refreshToken = jwt.sign(
    { id: user.id, email: user.email, type: 'user' },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiry }
  );
  
  return { accessToken, refreshToken };
};

export const generateAdminTokens = (admin) => {
  const accessToken = jwt.sign(
    { id: admin.id, email: admin.email, type: 'admin' },
    config.jwt.secret,
    { expiresIn: config.jwt.accessExpiry }
  );
  
  const refreshToken = jwt.sign(
    { id: admin.id, email: admin.email, type: 'admin' },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiry }
  );
  
  return { accessToken, refreshToken };
};

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (error) {
    return null;
  }
};

export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.refreshSecret);
  } catch (error) {
    return null;
  }
};

export const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  return null;
};

export const authMiddleware = (req, res, next) => {
  const token = extractToken(req);
  
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access token required' 
    });
  }
  
  const decoded = verifyToken(token);
  
  if (!decoded || decoded.type !== 'user') {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired access token' 
    });
  }
  
  req.user = decoded;
  next();
};

export const adminMiddleware = (req, res, next) => {
  const token = extractToken(req);
  
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Admin access token required' 
    });
  }
  
  const decoded = verifyToken(token);
  
  if (!decoded || decoded.type !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Admin access required' 
    });
  }
  
  req.admin = decoded;
  next();
};
