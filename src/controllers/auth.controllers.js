const AsyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const User = require('../models/user.models');
const ApiError = require('../utils/ApiError');


const accessAndRefreshToken = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;

        await user.save({validateBeforeSave: false});
        return {accessToken, refreshToken};
        
    } catch(err) {
        throw new ApiError(500, 'Something went wrong while generating tokens');
    }
}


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

const loginUser = AsyncHandler(async (req, res) => {

    const { username, email, password } = req.body;

    if(!password || (!username && !email)) {
        throw new ApiError(400, 'Password and either username or email are required');
    }

    // Find the user by username or email
    const user = await User.findOne({
        $or: [ {username}, {email}]
    });

    if(!user) {
        throw new ApiError(404, 'User not found with the provided username or email');
    }

    // validate the password
    const isPasswordCorrect = await user.isPasswordCorrect(password);

    if(!isPasswordCorrect) {
        throw new ApiError(401, 'Invalid password');
    }
    
    // Generate access and refresh tokens
    const { accessToken, refreshToken } = await accessAndRefreshToken(user._id);

    // Fetch the user data without password and refreshToken fields
    const userData = await User.findById(user._id).select('-password -refreshToken');

    // Strict the options for the cookie
    const cookieOptions = {
        httpOnly: true,
        secure: true
    }
    
    // Send the response with cookie
    return res
            .status(200)
            .cookie('accessToken', accessToken, cookieOptions)
            .cookie('refreshToken', refreshToken, cookieOptions)
            .json(new ApiResponse(200, userData, 'User logged in successfully'));

});

const getUserProfile = AsyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(200, req.user, 'User profile retrieved successfully')
    ); 
});

const logoutUser = AsyncHandler(async (req, res) => {
    // clear the refresh token in the database
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {refreshToken: 1},
        },
        { new: true }
    );

    // set the cookie options
    const cookieOptions = {
        httpOnly: true,
        secure: true
    };

    // clear the cookies and send the response

    return res
            .status(200)
            .clearCookie('accessToken', cookieOptions)
            .clearCookie('refreshToken', cookieOptions)
            .json(
                new ApiResponse(200, {}, 'User Logged Out Successfully')
            );
});

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    logoutUser
}