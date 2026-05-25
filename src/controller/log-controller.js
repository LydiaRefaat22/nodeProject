const Log         = require('../models/Log');
const Application = require('../models/Application');
const Developer   = require('../models/Developer');

// ─── POST A LOG ───────────────────────────────────────────────
exports.createLog = async (req, res) => {
  try {
    const { message, level, apiKey } = req.body;

    // 1. Validate API key exists in body
    if (!apiKey) {
      return res.status(401).json({
        status: 'fail',
        message: 'API key is required to post a log',
      });
    }

    // 2. Find the developer by API key
    const developer = await Developer.findOne({ apiKey });
    if (!developer) {
      return res.status(401).json({
        status: 'fail',
        message: 'Invalid API key',
      });
    }

    // 3. Find the application by name and make sure it belongs to that developer
    const application = await Application.findOne({
      name:      req.params.name,
      developer: developer._id,
    });

    if (!application) {
      return res.status(404).json({
        status: 'fail',
        message: `No application found with name "${req.params.name}"`,
      });
    }

    // 4. Validate message and level
    if (!message || !level) {
      return res.status(400).json({
        status: 'fail',
        message: 'Message and level are required',
      });
    }

    const validLevels = ['INFO', 'WARN', 'ERROR'];
    if (!validLevels.includes(level)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Level must be one of: INFO, WARN, ERROR',
      });
    }

    // 5. If the same message + level already exists, increment count
    //    Otherwise create a new log
    const existingLog = await Log.findOne({
      application: application._id,
      message,
      level,
    });

    let log;
    if (existingLog) {
      existingLog.count += 1;
      log = await existingLog.save();
    } else {
      log = await Log.create({
        message,
        level,
        application: application._id,
      });
    }

    res.status(201).json({
      status: 'success',
      data: { log },
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// ─── GET ALL LOGS ─────────────────────────────────────────────
exports.getLogs = async (req, res) => {
  try {
    // 1. Make sure the application exists and belongs to this developer
    const application = await Application.findOne({
      name:      req.params.name,
      developer: req.developer._id,
    });

    if (!application) {
      return res.status(404).json({
        status: 'fail',
        message: `No application found with name "${req.params.name}"`,
      });
    }

    // 2. Filtering
    const filter = { application: application._id };

    if (req.query.level) {
      const validLevels = ['INFO', 'WARN', 'ERROR'];
      if (!validLevels.includes(req.query.level)) {
        return res.status(400).json({
          status: 'fail',
          message: 'Level filter must be one of: INFO, WARN, ERROR',
        });
      }
      filter.level = req.query.level;
    }

    // 3. Sorting
    // Usage: ?sortBy=createdAt&order=desc
    const sortField = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.order  === 'asc' ? 1 : -1;
    const sort      = { [sortField]: sortOrder };

    // 4. Pagination
    // Usage: ?page=1&limit=10
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    // 5. Execute query
    const [logs, total] = await Promise.all([
      Log.find(filter).sort(sort).skip(skip).limit(limit),
      Log.countDocuments(filter),
    ]);

    res.status(200).json({
      status:  'success',
      total,
      page,
      pages:   Math.ceil(total / limit),
      results: logs.length,
      data:    { logs },
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};