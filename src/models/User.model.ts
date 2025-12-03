import mongoose, { Schema} from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser, USER_ROLES } from '../types/auth';



const userSchema = new Schema<IUser>({
    name: {
        type: String,
        required: [true, 'Name is required'],
        minlength: 3,
        maxlength: 30,
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
        trim: true
    },
    password: {
        type: String,
        required: true,
        trim: true,
        select: false
        
    },
    role: {
        type: String,
        enum: Object.values(USER_ROLES),
        default: USER_ROLES.USER
    }
}, { timestamps: true });

// Hash password before saving
userSchema.pre<IUser>('save', async function () {
    if (this.isModified('password')) {  
        this.password = await bcrypt.hash(this.password, 12);
    }
});


// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword: string) {
    return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUser>('User', userSchema);