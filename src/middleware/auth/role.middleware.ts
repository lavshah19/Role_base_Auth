import { Request, Response, NextFunction } from 'express';
import { USER_ROLES } from '../../types/auth';


interface AuthRequest extends Request {
  user?: any;
}

export const restrictTo = (...roles: USER_ROLES[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'You do not have permission to perform this action'
      });
    }
    next();
  };
};