const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// View engine (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// DB connect
const { MONGODB_URI, PORT = 3000 } = process.env;

mongoose.connect(MONGODB_URI, { dbName: undefined })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

// Routes
const taskRoutes = require('./routes/tasks');
app.use('/api/tasks', taskRoutes);

// Home page
app.get('/', (req, res) => {
  res.render('index');
});

// Start
app.listen(PORT, () => console.log(`🚀 Server listening on http://localhost:${PORT}`));
