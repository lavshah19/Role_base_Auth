import { Router } from 'express';
import {
  register,
  login,
  refreshToken,
  logout,
  getMe,
} from '../controllers/auth.controller';
import { protect } from '../middleware/auth/auth.middleware';
import { restrictTo } from '../middleware/auth/role.middleware';
import { USER_ROLES } from '../types/auth';
import { validate } from "../middleware/auth/zodValidate";
import { registerSchema, loginSchema } from "../validators/auth.schema";
import { loginRateLimiter } from '../middleware/rateLimiting/rateLimiter.middleware';
const router = Router();    

router.post('/register',loginRateLimiter, validate(registerSchema), register);
router.post('/login',loginRateLimiter, validate(loginSchema), login);
router.post('/refresh-token', refreshToken);
router.post('/logout', logout);

router.get('/me', protect, getMe);

// Protected routes
router.get('/admin', protect, restrictTo(USER_ROLES.ADMIN), (req, res) => {
  res.json({ message: 'Welcome Admin!' });
});

router.get('/moderator', protect, restrictTo(USER_ROLES.ADMIN, USER_ROLES.MODERATOR), (req, res) => {
  res.json({ message: 'Moderator or Admin access granted!' });
});

export default router;