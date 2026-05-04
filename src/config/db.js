const mongoose = require('mongoose');
const { DB_NAME } = require('../constants');
const dns = require('node:dns');

dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '8.8.4.4'])

const connectDB = async () => {
    try{
        await mongoose.connect(`${process.env.MONGO_URI}${DB_NAME}`);
        console.log('Database connected Successfully')
    } catch(err){
        console.error('Error connecting to MongoDB: ', err);
        process.exit(1);
    }
}

module.exports = connectDB