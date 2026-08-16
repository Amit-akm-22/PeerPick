const User = require('../../models/User');
const { generateToken } = require('../../utils/generateToken');
const { OAuth2Client } = require('google-auth-library');
const { sendOtpEmail } = require('../../utils/email');
const jwt = require('jsonwebtoken');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// @desc    Auth user & get token
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const collegeDomain = process.env.COLLEGE_DOMAIN || 'mitsgwl.ac.in';
    
    // Check for user email
    const user = await User.findOne({ email }).select('+password');
    
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }
    
    if (user.status !== 'active') {
      res.status(401);
      throw new Error(`Your account is ${user.status}`);
    }

    // Auto-verify college email users who aren't verified yet
    if (email.endsWith(`@${collegeDomain}`) && user.verificationStatus === 'active_unverified') {
      user.verificationStatus = 'active_verified';
      await user.save();
    }
    
    const token = generateToken(user._id, 'user');
    
    res.cookie('jwt_user', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });
    
    // Remove password from output
    user.password = undefined;
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;
    
    const userExists = await User.findOne({ $or: [{ email }, { phone }] });
    
    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    const collegeDomain = process.env.COLLEGE_DOMAIN || 'mitsgwl.ac.in';
    const isCollegeEmail = email && email.endsWith(`@${collegeDomain}`);
    
    const user = await User.create({
      name,
      email,
      phone,
      password,
      verificationStatus: isCollegeEmail ? 'active_verified' : 'active_unverified',
    });
    
    const token = generateToken(user._id, 'user');
    
    res.cookie('jwt_user', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    
    user.password = undefined;
    
    res.status(201).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/v1/auth/logout
// @access  Private
exports.logout = (req, res) => {
  res.cookie('jwt_user', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    expires: new Date(0),
  });
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};

// @desc    Get current user profile (gracefully handles unauthenticated state)
// @route   GET /api/v1/auth/me
// @access  Public (internally protected)
exports.getMe = async (req, res, next) => {
  try {
    // Primary: HttpOnly cookie (all browsers except iOS Safari cross-origin)
    // Fallback: Authorization: Bearer <token> (for iOS Safari ITP workaround)
    let token = req.cookies?.jwt_user;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(200).json({ success: true, data: null });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(200).json({ success: true, data: null });
    }

    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return res.status(200).json({ success: true, data: null });
    }

    // Auto-verify existing users who have a college email but are still unverified
    const collegeDomain = process.env.COLLEGE_DOMAIN || 'mitsgwl.ac.in';
    if (user.email.endsWith(`@${collegeDomain}`) && user.verificationStatus === 'active_unverified') {
      user.verificationStatus = 'active_verified';
      await user.save();
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Auth user using Google OAuth
// @route   POST /api/v1/auth/google
// @access  Public
exports.googleLogin = async (req, res, next) => {
  try {
    const { credential } = req.body;
    
    if (!credential) {
      res.status(400);
      throw new Error('Google credential is required');
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture: profileImage } = payload;

    // Allow all emails for now, as requested
    // if (!email.endsWith('@mitsgwl.ac.in')) {
    //   res.status(403);
    //   throw new Error('Only @mitsgwl.ac.in email addresses are allowed.');
    // }

    let user = await User.findOne({ email });

    if (user) {
      // Update existing user if they logged in with Google (link account)
      user.googleId = googleId;
      user.authProvider = 'google';
      if (!user.profileImage) user.profileImage = profileImage;
      // Auto-verify college email users
      const collegeDomain = process.env.COLLEGE_DOMAIN || 'mitsgwl.ac.in';
      user.verificationStatus = email.endsWith(`@${collegeDomain}`) ? 'active_verified' : user.verificationStatus;
      await user.save();
    } else {
      // Create new user
      const collegeDomain = process.env.COLLEGE_DOMAIN || 'mitsgwl.ac.in';
      user = await User.create({
        name,
        email,
        profileImage,
        authProvider: 'google',
        googleId,
        verificationStatus: email.endsWith(`@${collegeDomain}`) ? 'active_verified' : 'active_unverified',
      });
    }

    if (!user.isActive || user.verificationStatus === 'deactivated') {
      res.status(401);
      throw new Error('Your account is deactivated');
    }

    const token = generateToken(user._id, 'user');
    
    res.cookie('jwt_user', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    
    // Also return token in body so iOS Safari (ITP blocks cross-origin cookies)
    // can store it in localStorage and send it as Authorization: Bearer <token>
    res.status(200).json({
      success: true,
      token,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify college email using Google OAuth
// @route   POST /api/v1/auth/verify-college-google
// @access  Private
exports.verifyCollegeGoogle = async (req, res, next) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      res.status(400);
      throw new Error('Google credential is required');
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    
    const payload = ticket.getPayload();
    const { email } = payload;
    
    const collegeDomain = process.env.COLLEGE_DOMAIN || 'mitsgwl.ac.in';
    
    if (!email.endsWith(`@${collegeDomain}`)) {
      res.status(400);
      throw new Error(`Please select your official @${collegeDomain} email account.`);
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Update user status
    user.collegeEmail = email;
    user.verificationStatus = 'active_verified';
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Email verified successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};
