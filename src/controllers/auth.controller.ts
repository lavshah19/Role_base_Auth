import { Request, Response } from 'express';
import User from '../models/User.model';
import RefreshToken from '../models/RefreshToken.model';
import { generateAccessToken, verifyRefreshToken } from '../utils/jwt';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthError } from '../utils/authError';
import { USER_ROLES } from '../types/auth';
import { sendTokenResponse } from '../utils/sendTokenResponse ';

export const register = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw new AuthError('User already exists', 400);
    }

    const user = await User.create({
        name,
        email,
        password,
        role: role || USER_ROLES.USER,
    });

    await sendTokenResponse(user, res,email,false);
});


export const login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
        throw new AuthError('Invalid credentials', 401);
    }

    await sendTokenResponse(user, res,email,true);
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken: tokenFromCookie } = req.cookies;

    if (!tokenFromCookie) {
        throw new AuthError('No refresh token provided', 401);
    }

    const decoded = verifyRefreshToken(tokenFromCookie) as { id: string };

    const storedToken = await RefreshToken.findOne({
        token: tokenFromCookie,
        user: decoded.id,
    });

    if (!storedToken) {
        throw new AuthError('Invalid or expired refresh token', 401);
    }

    const user = await User.findById(decoded.id);

    if (!user) {
        throw new AuthError('User not found', 404);
    }

    const newAccessToken = generateAccessToken({
        id: user._id.toString(),
        role: user.role,
    });

    res.json({
        success: true,
        accessToken: newAccessToken,
        message: 'Token refreshed successfully',
    });
});


export const logout = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.cookies;

    if (refreshToken) {
        await RefreshToken.deleteOne({ token: refreshToken });
    }

    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
    });

    res.json({  success: true, message: 'Logged out successfully' });
});


export const getMe = (req: any, res: Response) => {
    res.json({ 
        success: true,
        message: 'User found successfully',
        user: req.user
     });
};