import { Request, Response, NextFunction } from 'express';
import { USER_ROLES } from '../../types/auth';
import { AuthError } from '../../utils/authError';


interface AuthRequest extends Request {
  user?: any;
}

export const restrictTo = (...roles: USER_ROLES[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AuthError(
        'You do not have permission to perform this action',
        403
      );
    }

    next();
  };
};
