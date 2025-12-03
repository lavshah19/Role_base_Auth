import mongoose, { Document } from "mongoose";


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