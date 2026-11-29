
import User from '../models/user.model.js';
import bcryptjs from 'bcryptjs';
import { errorHandler } from '../utils/error.js';
import jwt from 'jsonwebtoken';
import adminAuth from '../firebaseAdmin.js';

// SIGNUP
export const signup = async (req, res, next) => {
  const { username, email, password } = req.body || {};

  if (!username?.trim() || !email?.trim() || !password || password.length < 8) {
    return next(
      errorHandler(
        400,
        'Username, email, and password of at least 8 characters are required.'
      )
    );
  }

  try {
    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return next(errorHandler(409, 'An account with this email already exists.'));
    }

    const hashedPassword = bcryptjs.hashSync(password, 12);

    const newUser = new User({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json('User created successfully!');
  } catch (error) {
    next(error);
  }
};

// SIGNIN
export const signin = async (req, res, next) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return next(errorHandler(400, 'Email and password are required.'));
  }

  try {
    const validUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!validUser) {
      return next(errorHandler(404, 'User not found!'));
    }

    const validPassword = await bcryptjs.compare(
      password,
      validUser.password
    );

    if (!validPassword) {
      return next(errorHandler(401, 'Wrong credentials!'));
    }

    if (!process.env.JWT_SECRET) {
      return next(errorHandler(500, 'JWT_SECRET is not configured.'));
    }

    const token = jwt.sign(
      { id: validUser._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: pass, ...rest } = validUser._doc;

    res
      .cookie('access_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .status(200)
      .json(rest);
  } catch (error) {
    next(error);
  }
};

// GOOGLE SIGNIN
export const google = async (req, res, next) => {
  try {
    const { idToken } = req.body || {};

    if (!idToken) {
      return next(errorHandler(400, 'Google ID token is required.'));
    }

    // Verify Firebase ID token
    const decodedToken = await adminAuth.verifyIdToken(idToken);

    const { email, name, picture } = decodedToken;

    if (!email) {
      return next(errorHandler(400, 'Google account email is missing.'));
    }

    const normalizedEmail = email.toLowerCase();

    let user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      // Generate username from Google display name
      const baseUsername = (name || normalizedEmail.split('@')[0])
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '');

      let username = baseUsername;

      // Check whether username already exists
      let existingUsername = await User.findOne({ username });

      // Add random numbers only if username is already taken
      while (existingUsername) {
        username = `${baseUsername}${Math.floor(1000 + Math.random() * 9000)}`;
        existingUsername = await User.findOne({ username });
      }

      const generatedPassword =
        Math.random().toString(36).slice(-8) +
        Math.random().toString(36).slice(-8);

      const hashedPassword = bcryptjs.hashSync(generatedPassword, 12);

      user = new User({
        username,
        email: normalizedEmail,
        password: hashedPassword,
        avatar: picture || '',
      });

      await user.save();
    }

    if (!process.env.JWT_SECRET) {
      return next(errorHandler(500, 'JWT_SECRET is not configured.'));
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: pass, ...rest } = user._doc;

    res
      .cookie('access_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .status(200)
      .json(rest);
  } catch (error) {
    next(error);
  }
};

// SIGNOUT
export const signOut = async (req, res, next) => {
  try {
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    res.status(200).json('User has been logged out!');
  } catch (error) {
    next(error);
  }
};
