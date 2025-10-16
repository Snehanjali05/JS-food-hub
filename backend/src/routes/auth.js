import express from 'express';
import Joi from 'joi';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { verifyToken, restrictToAdmin } from '../middleware/auth.js';
import { sendOtpEmail } from '../config/email.js';

const router = express.Router();

const registerSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .required()
    .pattern(/^[A-Za-z ]+$/)
    .messages({
      'string.min': 'Name must be at least 2 characters',
      'string.max': 'Name cannot exceed 50 characters',
      'string.pattern.base': 'Name must contain only letters and spaces',
      'any.required': 'Name is required',
    }),
  email: Joi.string()
    .email()
    .max(254)
    .required()
    .messages({
      'string.email': 'Please enter a valid email',
      'string.max': 'Email cannot exceed 254 characters',
      'any.required': 'Email is required',
    }),
  phone: Joi.string()
    .pattern(/^\+?\d{10,}$/)
    .required()
    .messages({
      'string.pattern.base':
        'Phone number must be 10 digits (India) or follow E.164 format (e.g., +1234567890)',
      'any.required': 'Phone number is required',
    }),
  password: Joi.string()
    .min(8)
    .pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/
    )
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters',
      'string.pattern.base':
        'Password must include 1 uppercase, 1 lowercase, 1 number, 1 special character',
      'any.required': 'Password is required',
    }),
});

const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .max(254)
    .required()
    .messages({
      'string.email': 'Please enter a valid email',
      'string.max': 'Email cannot exceed 254 characters',
      'any.required': 'Email is required',
    }),
  password: Joi.string()
    .min(8)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters',
      'any.required': 'Password is required',
    }),
});

const otpSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please enter a valid email address',
    'any.required': 'Email is required',
  }),
  otp: Joi.string()
    .required()
    .pattern(/^\d{6}$/)
    .messages({
      'string.pattern.base': 'OTP must be a 6-digit number',
      'any.required': 'OTP is required',
    }),
});


const generateOtp = async () => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const salt = await bcrypt.genSalt(10);
  const otpHash = await bcrypt.hash(otp, salt);
  const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  return { otp, otpHash, otpExpires };
};


// REGISTER 
router.post('/register', async (req, res) => {
  try {
    const { error } = registerSchema.validate(req.body, { abortEarly: false });
    if (error) {
      const errors = error.details.map((err) => err.message);
      return res.status(400).json({ errors });
    }

    const { name, email, phone, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res
        .status(400)
        .json({ errors: ['This email is already registered'] });

    const { otp, otpHash, otpExpires } = await generateOtp();

    const user = new User({
      name,
      email,
      phone,
      passwordHash: password,
      role: 'user',
      otpHash,
      otpExpires,
      isEmailVerified: false,
    });

    await user.save();

    try {
      await sendOtpEmail({
        to: email,
        subject: 'Your OTP code for JS Food Hub',
        text: `Hello ${name},\n\nYour OTP code is: ${otp}\nThis code will expire in 10 minutes.\n\nThanks,\nJS Food Hub`,
        html: `
          <h2>Hello ${name},</h2>
          <p>Your OTP code is:</p>
          <h1 style="color:#2e86de;">${otp}</h1>
          <p>This code will expire in <b>10 minutes</b>.</p>
          <br/>
          <p>Thanks,<br/>JS Food Hub Team</p>
        `,
      });
    } catch (emailError) {
      return res
        .status(500)
        .json({ errors: ['Failed to send OTP email. Please try again.'] });
    }

    res.status(201).json({
      message:
        'Registration successful. Please check your email for the OTP to verify your account.',
    });
  } catch (error) {
    console.error('Registration error:', error.message);
    res
      .status(500)
      .json({ errors: ['An unexpected error occurred during registration'] });
  }
});

// LOGIN 
router.post('/login', async (req, res) => {
  try {
    const { error } = loginSchema.validate(req.body, { abortEarly: false });
    if (error) {
      const errors = error.details.map((err) => err.message);
      return res.status(400).json({ errors });
    }

    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ errors: ['Invalid email or password'] });

    if (!user.isEmailVerified)
      return res
        .status(403)
        .json({ errors: ['Please verify your email before logging in'] });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res.status(401).json({ errors: ['Invalid email or password'] });

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 3600000,
    });

    res.json({
      message: 'Login successful',
      token,
      user: {
        userId: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ errors: ['An unexpected error occurred during login'] });
  }
});

// LOGOUT
router.post('/logout', (req, res) => {
  try {
    res.cookie('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      expires: new Date(0),
    });
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error.message);
    res.status(500).json({ errors: ['An unexpected error occurred during logout'] });
  }
});

// ME 
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('name email role isEmailVerified');
    if (!user) return res.status(404).json({ errors: ['User not found'] });
    if (!user.isEmailVerified)
      return res.status(403).json({ errors: ['Please verify your email'] });
    res.json({
      userId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    });
  } catch (error) {
    console.error('Fetch user error:', error.message);
    res.status(500).json({ errors: ['An unexpected error occurred'] });
  }
});

// PROTECTED ROUTE 
router.get('/protected', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('isEmailVerified');
    if (!user) return res.status(404).json({ errors: ['User not found'] });
    if (!user.isEmailVerified)
      return res.status(403).json({ errors: ['Please verify your email'] });
    res.json({
      message: 'Access granted to protected route',
      userId: req.userId,
      role: req.role,
    });
  } catch (error) {
    console.error('Protected route error:', error.message);
    res.status(500).json({ errors: ['An unexpected error occurred'] });
  }
});

// ADMIN DASHBOARD 
router.get('/admin/dashboard', verifyToken, restrictToAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('isEmailVerified');
    if (!user) return res.status(404).json({ errors: ['User not found'] });
    if (!user.isEmailVerified)
      return res.status(403).json({ errors: ['Please verify your email'] });
    res.json({
      message: 'Access granted to admin dashboard',
      userId: req.userId,
      role: req.role,
    });
  } catch (error) {
    console.error('Admin dashboard error:', error.message);
    res.status(500).json({ errors: ['An unexpected error occurred'] });
  }
});

// VERIFY EMAIL (OTP) - MODIFIED TO SEND WELCOME EMAIL ON SUCCESS
router.post('/verify-email', async (req, res) => {
  try {
    const { error } = otpSchema.validate(req.body, { abortEarly: false });
    if (error) {
      const errors = error.details.map((err) => err.message);
      return res.status(400).json({ errors });
    }

    const { email, otp } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ errors: ['User not found'] });
    if (user.isEmailVerified)
      return res.status(400).json({ errors: ['Email already verified'] });

    const maxAttempts = 5;
    const lockoutDuration = 30 * 60 * 1000;
    if (
      user.otpAttempts >= maxAttempts &&
      user.otpLastAttempt &&
      Date.now() - user.otpLastAttempt < lockoutDuration
    ) {
      const remainingTime = Math.ceil(
        (lockoutDuration - (Date.now() - user.otpLastAttempt)) / 60000
      );
      return res.status(429).json({
        errors: [`Too many attempts. Try again in ${remainingTime} minutes`],
      });
    }

    if (!user.otpHash || !user.otpExpires || user.otpExpires < Date.now())
      return res
        .status(400)
        .json({ errors: ['OTP has expired or is invalid. Request a new OTP'] });

    const isMatch = await bcrypt.compare(otp, user.otpHash);
    if (!isMatch) {
      user.otpAttempts += 1;
      user.otpLastAttempt = new Date();
      await user.save();
      const attemptsLeft = maxAttempts - user.otpAttempts;
      return res
        .status(400)
        .json({ errors: [`Invalid OTP. ${attemptsLeft} attempts remaining`] });
    }

    // Mark user as verified and clear OTP fields
    user.isEmailVerified = true;
    user.otpHash = null;
    user.otpExpires = null;
    user.otpAttempts = 0;
    user.otpLastAttempt = null;
    await user.save();

    // AUTOMATICALLY SEND WELCOME EMAIL
    try {
        const subject = 'Welcome to JS Food Hub!';
        
        const textContent = `Hello ${user.name}, Welcome to JS Food Hub! Your email has been successfully verified. Enjoy exploring our delicious menu and exclusive offers.`;
        
        const htmlContent = `
            <h2>Welcome, ${user.name}!</h2>
            <p>Thank you for verifying your email with **JS Food Hub**. You're now all set to explore our delicious menu and enjoy exclusive offers.</p>
            <p>Click <a href="http://localhost:5173/menu" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-align: center; text-decoration: none; display: inline-block; border-radius: 5px;">Explore Our Menu</a></p>
            <br/>
            <p>Happy Ordering!<br/>JS Food Hub Team</p>
        `;

        await sendOtpEmail({
            to: user.email,
            subject: subject,
            text: textContent,
            html: htmlContent,
        });
    } catch (emailError) {
        console.error('Failed to send welcome email (Non-critical):', emailError.message);
    }

    res.json({ 
        message: 'Email verified successfully! A welcome email has been sent to your inbox. You can now log in.',
    });
  } catch (error) {
    console.error('Verify email error:', error.message);
    res.status(500).json({ errors: ['An unexpected error occurred during OTP verification'] });
  }
});

// RESEND OTP (Unchanged)
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ errors: ['Email is required'] });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ errors: ['User not found'] });
    if (user.isEmailVerified)
      return res.status(400).json({ errors: ['Email already verified'] });

    const lastAttempt = user.otpLastAttempt || new Date(0);
    // 1-minute rate limit for resending OTP
    if (Date.now() - lastAttempt < 60 * 1000)
      return res
        .status(429)
        .json({ errors: ['Please wait 1 minute before requesting another OTP'] });

    const { otp, otpHash, otpExpires } = await generateOtp();
    user.otpHash = otpHash;
    user.otpExpires = otpExpires;
    user.otpAttempts = 0;
    user.otpLastAttempt = new Date();
    await user.save();

    try {
      await sendOtpEmail({
        to: user.email,
        subject: 'Your new OTP for JS Food Hub',
        text: `Hello ${user.name}, your new OTP is: ${otp}`,
        html: `<p>Hello ${user.name},</p><h2>${otp}</h2><p>This code will expire in 10 minutes.</p>`,
      });
    } catch (emailError) {
      return res
        .status(500)
        .json({ errors: ['Failed to send OTP email. Please try again.'] });
    }

    res.json({ message: 'OTP sent successfully to your email' });
  } catch (error) {
    console.error('Resend OTP error:', error.message);
    res.status(500).json({ errors: ['An unexpected error occurred while resending OTP'] });
  }
});


// ❌ ROUTE REMOVED: This manual route is no longer needed since the welcome email 
// is sent automatically upon successful verification in the '/verify-email' route.
// router.post('/send-test-email', async (req, res) => { ... });

export default router;
