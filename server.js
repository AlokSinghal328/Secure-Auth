require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

connectDB()
    .then(() => {
        PORT = process.env.PORT || 5000;
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        })
    })
    .catch((err) => {
        console.error('Failed to connect to the database', err);
    });