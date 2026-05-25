const express             = require('express');
const { createLog, getLogs } = require('../controller/log-controller');
const { protect }         = require('../middleware/auth-middleware');

const router = express.Router({ mergeParams: true });

router.route('/')
  .get(protect, getLogs)     
  .post(createLog);          

module.exports = router;