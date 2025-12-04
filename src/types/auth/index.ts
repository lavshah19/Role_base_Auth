import mongoose, { Document } from "mongoose";
import { Request } from 'express';

export interface IRefreshToken extends Document {
    token: string;
    user: mongoose.Types.ObjectId;
    expiresAt: Date;
    createdAt: Date;
}
export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: USER_ROLES;
    comparePassword(candidatePassword: string): Promise<boolean>;
}

export enum USER_ROLES {
    USER = 'user',
    MODERATOR = 'moderator',
    ADMIN = 'admin'
}

export type SafeUser = {
  _id?: string;
  name: string;
  email: string;
  role: USER_ROLES;
};


export interface AuthRequest extends Request {
  user?: SafeUser;
}