const AsyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const User = require('../models/user.models');
const ApiError = require('../utils/ApiError');


const registerUser = AsyncHandler(async (req, res) => {
    const {username, email, password, role = "user"} = req.body;

    // Validate the input
    if(!username || !email || !password) {
        throw new ApiError(400, "All fields are required");
    }

    // Check if the username or email already exists
    const [usernameExists, emailExists] = await Promise.all([
        User.findOne({username}),
        User.findOne({email})
    ])

    // Handle the case where username and email already exist
    if(usernameExists && emailExists) {
        throw new ApiError(409, `Username ${username} and Email ${email} already exists`);
    }
    else if(usernameExists) {
        throw new ApiError(409, `Username ${username} already exists`);
    }
    else if(emailExists) {
        throw new ApiError(409, `Email ${email} already exists`);
    }

    // Create the user
    const user = await User.create({username, email, password, role});
   

    // Retrieve the created user without the password and refreshToken fields
    const createdUser = await User.findById(user._id).select('-password -refreshToken');

    if(!createdUser) {
        throw new ApiError(500, 'Something went wrong while retrieving the user')
    }


    // Send the response
    res.status(201).json(
        new ApiResponse(201, createdUser, 'User registered successfully')
    )

});

module.exports = {
    registerUser
}