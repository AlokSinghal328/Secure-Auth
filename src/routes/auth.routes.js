const express = require('express');
const authController = require('../controllers/auth.controllers');
const { verifyAccessToken } = require('../middlewares/auth.middlewares');

const router = express.Router();

router.route('/register').post(authController.registerUser);
router.route('/login').post(authController.loginUser);
router.route('/profile').get(verifyAccessToken, authController.getUserProfile);
router.route('/logout').post(verifyAccessToken, authController.logoutUser);

module.exports = router;