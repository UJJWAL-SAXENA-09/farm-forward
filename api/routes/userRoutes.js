
const express = require("express") ;
const { rateLimit } = require('express-rate-limit')
const {getUserController , updateUserController , updatePasswordController , resetPasswordController , deleteUserController} = require("../controllers/userControllers");
const {authMiddleware } = require("../middlewares/authMiddleware")

const router = express.Router() ;
const resetLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many attempts. Please try again later.' },
})


router.get('/getUser' , authMiddleware ,  getUserController)  ;

router.post('/updateUser' , authMiddleware , updateUserController) ;

router.post("/updatePassword" , authMiddleware , updatePasswordController )

router.post("/resetPassword" , resetLimit, resetPasswordController)

router.delete("/deleteUser/:email" , authMiddleware , deleteUserController )




module.exports = router ;
