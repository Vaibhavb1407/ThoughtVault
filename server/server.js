const express = require('express');
const dotenv = require('dotenv').config();
const { errorHandler } = require('./middleware/errorMiddleware');
const connectDB = require('./config/db');
const cors = require('cors');

const port = process.env.PORT || 5000;

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use('/api/thoughts', require('./routes/thoughts'));
app.use('/api/auth', require('./routes/auth'));

// Serve frontend static files (vanilla HTML/CSS/JS)
const path = require('path');
app.use(express.static(path.join(__dirname, '../client')));

app.get(/.*/, (req, res) =>
    res.sendFile(path.resolve(__dirname, '../client', 'index.html'))
);

app.use(errorHandler);

app.listen(port, () => console.log(`Server started on port ${port}`));
