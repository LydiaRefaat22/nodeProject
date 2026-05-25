const jwt       = require('jsonwebtoken');
const Developer = require('../models/Developer');

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.jwt) {
      token = req.cookies.jwt;
    }

    if (!token) {
      return res.status(401).json({
        status: 'fail',
        message: 'You are not logged in. Please log in to get access.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const developer = await Developer.findById(decoded.id);
    if (!developer) {
      return res.status(401).json({
        status: 'fail',
        message: 'The developer belonging to this token no longer exists.',
      });
    }

    req.developer = developer;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ status: 'fail', message: 'Invalid token.' });
    }
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ status: 'fail', message: 'Token has expired. Please log in again.' });
    }
    res.status(500).json({ status: 'error', message: err.message });
  }
};

module.exports = { protect };