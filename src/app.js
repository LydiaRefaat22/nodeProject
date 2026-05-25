const express           = require('express');
const cookieParser      = require('cookie-parser');
const authRoutes        = require('./routes/auth-routes');
const applicationRoutes = require('./routes/app-Routing');
const logRoutes         = require('./routes/log-routes');

const app = express();


app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:4200');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());
app.use(cookieParser());


app.use('/api/users',                       authRoutes);
app.use('/api/applications/:name/logs',     logRoutes);
app.use('/api/applications',                applicationRoutes);

app.get('/', (req, res) => res.json({ message: 'Logify API is running' }));

module.exports = app;