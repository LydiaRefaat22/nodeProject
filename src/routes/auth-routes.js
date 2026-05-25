const express = require('express');
const { register, login, logout } = require('../controller/auth-controller');
const { protect } = require('../middleware/auth-middleware');
console.log("Type of protect is:", typeof protect);
const router = express.Router();

router.post('/register', register);
router.post('/login',    login);
router.post('/logout',   protect, logout); 

module.exports = router;