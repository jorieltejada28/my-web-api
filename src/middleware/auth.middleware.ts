import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ 
      status: 'error', 
      message: 'Access Denied: No token provided' 
    });
  }

  try {
    const secret = process.env.JWT_SECRET || 'fallback_secret';
    
    const decoded = jwt.verify(token, secret);

    req.user = decoded;
    
    next();
  } catch (error) {
    return res.status(403).json({ 
      status: 'error', 
      message: 'Invalid or Expired Token' 
    });
  }
};