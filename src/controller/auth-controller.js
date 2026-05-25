const jwt        = require('jsonwebtoken');
const Developer  = require('../models/Developer');

const signToken = (id) => {
  const jwtSecret = process.env.JWT_SECRET;
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';

  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured in environment');
  }

  return jwt.sign({ id }, jwtSecret, {
    expiresIn: jwtExpiresIn,
  });
};

const sendToken = (developer, statusCode, res) => {
  const token = signToken(developer._id);

  res.cookie('jwt', token, {
    httpOnly: true,
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    secure: process.env.NODE_ENV === 'production',
  });

  developer.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    token,
    data: { developer },
  });
};

exports.register = async (req, res) => {
  try {
    console.log('>>> STEP 1: register hit');
    const { username, email, password } = req.body;
    console.log('>>> STEP 2: body parsed', { username, email });

    const existing = await Developer.findOne({
      $or: [{ email }, { username }],
    });
    console.log('>>> STEP 3: existing check done');

    if (existing) {
      return res.status(400).json({
        status: 'fail',
        message: 'Username or email already in use',
      });
    }

    console.log('>>> STEP 4: about to create developer');
    const developer = await Developer.create({ username, email, password });
    console.log('>>> STEP 5: developer created successfully');

    sendToken(developer, 201, res);
  } catch (err) {
    console.error('>>> FULL ERROR MESSAGE:', err.message);
    console.error('>>> FULL ERROR STACK:', err.stack);
    console.error('>>> FULL ERROR OBJECT:', err);
    res.status(500).json({
      status: 'error',
      message: err.message,
      stack: err.stack,
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide email and password',
      });
    }

    const developer = await Developer.findOne({ email }).select('+password');

    if (!developer || !(await developer.comparePassword(password))) {
      return res.status(401).json({
        status: 'fail',
        message: 'Incorrect email or password',
      });
    }

    sendToken(developer, 200, res);
  } catch (err) {
    console.error('>>> LOGIN ERROR:', err);
    res.status(500).json({ status: 'error', message: err.message, stack: err.stack });
  }
};

exports.logout = (req, res) => {
  res.cookie('jwt', 'loggedout', {
    httpOnly: true,
    expires: new Date(Date.now() + 1000),
  });

  res.status(200).json({ status: 'success', message: 'Logged out successfully' });
};