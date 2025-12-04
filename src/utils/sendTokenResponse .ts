import { loginLimiter } from "../middleware/rateLimiting/rateLimiter.middleware";
import { generateAccessToken, generateRefreshToken } from "./jwt";
import { Response } from "express";
import RefreshToken from "../models/RefreshToken.model";

export const sendTokenResponse = async (user: any, res: Response,email:string,isLogin:boolean ) => {
    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });


    await RefreshToken.create({
        token: refreshToken,
        user: user._id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });


    await RefreshToken.deleteMany({ user: user._id, token: { $ne: refreshToken } });


    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    await loginLimiter.delete(email.toLocaleLowerCase());

    res.json({
        success: true,
        accessToken,
        message: isLogin ? 'Logged in successfully' : 'Registered successfully',    
        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    });
};
