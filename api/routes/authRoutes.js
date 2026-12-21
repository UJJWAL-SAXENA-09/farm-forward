const express = require('express')
const { rateLimit } = require('express-rate-limit')
const {registerController , loginController} = require("../controllers/authControllers")

const router = express.Router()
const authLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many attempts. Please try again later.' },
})

// routes
// register || POST

router.post('/register' , authLimit, registerController) ;

router.post('/login' , authLimit, loginController)


// Exports the router instance so it can be used in other files
module.exports = router ;
