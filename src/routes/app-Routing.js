const express = require('express');
const {
  getAllApplications,
  getApplicationByName,
  createApplication,
  deleteApplication,
} = require('../controller/application.controller');
const { protect } = require('../middleware/auth-middleware');

const router = express.Router();

// All application routes are protected
router.use(protect);

router.route('/')
  .get(getAllApplications)
  .post(createApplication);

router.route('/:name')
  .get(getApplicationByName)
  .delete(deleteApplication);

module.exports = router;