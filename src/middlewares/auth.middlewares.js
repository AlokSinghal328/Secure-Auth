const JWT = require('jsonwebtoken');
const User = require('../models/user.models');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const verifyAccessToken = asyncHandler(async (req, res, next) => {
    try {

        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");

        if(!token) {
            throw new ApiError(401, 'Unauthorized: Access token is missing');
        }

        const decodedToken = JWT.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decodedToken._id).select('-password -refreshToken');

        if(!user) {
            throw new ApiError(401, 'Unauthorized: User not found');
        }

        req.user = user;

        next();

    } catch(error) {
        throw new ApiError(401, error?.message || 'invalid access token');
    }
})

module.exports = { verifyAccessToken };