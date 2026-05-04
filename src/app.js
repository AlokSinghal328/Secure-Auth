const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth.routes')

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

app.use(express.json({limit : '16kb'}));

app.use(express.urlencoded({extended: true, limit: '16kb'}));

app.use(cookieParser());


// Routes
app.use('/api/auth', authRoutes);





module.exports = app;