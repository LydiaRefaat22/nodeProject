const Application = require('../models/Application');
const Log         = require('../models/Log');

//GET ALL APPLICATIONS (only the developer's own) ─────────
exports.getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find({ developer: req.developer._id });

    res.status(200).json({
      status: 'success',
      results: applications.length,
      data: { applications },
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// ─── GET APPLICATION BY NAME ──────────────────────────────────
exports.getApplicationByName = async (req, res) => {
  try {
    const app = await Application.findOne({
      name:      req.params.name,
      developer: req.developer._id,   // ensure ownership
    });

    if (!app) {
      return res.status(404).json({
        status: 'fail',
        message: `No application found with name "${req.params.name}"`,
      });
    }

    res.status(200).json({
      status: 'success',
      data: { application: app },
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// CREATE APPLICATION
exports.createApplication = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        status: 'fail',
        message: 'Application name is required',
      });
    }

    // Check for whitespace
    if (/\s/.test(name)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Application name must not contain whitespace',
      });
    }

    // Check global uniqueness (across ALL developers)
    const existing = await Application.findOne({ name });
    if (existing) {
      return res.status(400).json({
        status: 'fail',
        message: `Application name "${name}" is already taken`,
      });
    }

    const application = await Application.create({
      name,
      developer: req.developer._id,
    });

    res.status(201).json({
      status: 'success',
      data: { application },
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// ─── DELETE APPLICATION ───────────────────────────────────────
exports.deleteApplication = async (req, res) => {
  try {
    const app = await Application.findOne({
      name:      req.params.name,
      developer: req.developer._id,   // only owner can delete
    });

    if (!app) {
      return res.status(404).json({
        status: 'fail',
        message: `No application found with name "${req.params.name}"`,
      });
    }

    // Delete all logs belonging to this application first
    await Log.deleteMany({ application: app._id });

    // Then delete the application
    await app.deleteOne();

    res.status(200).json({
      status: 'success',
      message: `Application "${req.params.name}" and all its logs have been deleted`,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};