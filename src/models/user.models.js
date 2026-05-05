const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const JWT = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isEmailVerified: {
        type: Boolean,
        default: true
    },
    refreshToken: {
        type: String
    }

}, { timestamps: true } );

userSchema.pre('save', async function() {
    if(!this.isModified('password')) return ;

    this.password = await bcrypt.hash(this.password, 10);
})

userSchema.methods.isPasswordCorrect = async function(password) {
    return await bcrypt.compare(password, this.password);
}

userSchema.methods.generateAccessToken = function(){
    return JWT.sign({
        _id: this._id,
        username: this.username,
        email: this.email
    }
    , process.env.JWT_SECRET,
    {
        expiresIn: process.env.JWT_EXPIRES_IN
    });
}

userSchema.methods.generateRefreshToken = function() {
    return JWT.sign({
        _id: this._id
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN
    });
}

const User = mongoose.model('User', userSchema);

module.exports = User;