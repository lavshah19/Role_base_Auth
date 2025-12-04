import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../../utils/jwt';
import User from '../../models/User.model';
import { AuthError } from '../../utils/authError';
import { asyncHandler } from '../../utils/asyncHandler';
import { AuthRequest, SafeUser } from '../../types/auth';


export const protect = asyncHandler(
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    let token;

    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new AuthError('Not authorized, no token', 401);
    }

    const decoded = verifyAccessToken(token) as { id: string; role: string };
    

    const user = await User.findById(decoded.id);

    if (!user) {
      throw new AuthError('User not found', 401);
    }
    const safeUser:SafeUser ={
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    }
    req.user = safeUser;

    next();
  }
);
