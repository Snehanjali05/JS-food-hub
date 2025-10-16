import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            minlength: [2, 'Name must be at least 2 characters'],
            maxlength: [50, 'Name cannot exceed 50 characters']
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
        },
        phone: {
            type: String,
            required: [true, 'Phone numbernis required'],
            trim: true,
            match: [/^\+?[\d\s-]{10,}$/, 'Please enter a valid phone number'],
        },
        passwordHash: {
            type: String,
            required: [true, 'password is required'],
            minlength: [6, 'password must be at least 6 characters']
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user'
        },
        isEmailVerified: {
            type: Boolean,
            default: false,
        },
        otpHash: {
            type: String,
            default: null,
        },
        otpExpires: {
            type: Date,
            default: null,
        },
        otpAttempts: {
            type: Number,
            default: 0,
        },
        otpLastAttempt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true}
);

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('passwordHash')) {
        return next();
    }
    try {
        const salt = await bcrypt.genSalt(10);
        this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
        next();
    } catch (error) {
        next(error);
    }
});


// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword){
    return await bcrypt.compare(candidatePassword, this.passwordHash);
};


// Reset OTP attempts after lockout period
userSchema.pre('findOneAndUpdate', async function (next) {
    const update = this.getUpdate();
    if(update.otpAttempts){
        const user = await
        this.model.findOne(this.getQuery());
        const lockoutDuration = 30*60*1000; // 30 minutes
        if (user && user.otpLastAttempt && Date,now() - user.otpLastAttempt >= lockoutDuration){
            update.otpAttempts = 0;
            update.otpLastAttempt = null;
        }
    }
    next();
});

export default mongoose.model('User', userSchema);