const userModel = require("../models/userModel") ;
const bcrypt = require("bcryptjs") ;
const hashPassword = require("../utils/hashPassword") ;
const { generateToken } = require("../utils/jwtUtils") ;


const registerController = async (req , res) => {
    console.log("message 2")
    try{
        // destructuring .
        const {userName , email , password , phone , address , security } = req.body

        // validation

        if(!userName || !email || !password || !phone || !security?.question || !security?.answer){
            return res.status(500).send({
                success : false ,
                message : 'Please provide all required fields, including security question and answer.'
            })
        }

        // Check user

        const existing = await userModel.findOne({email})

        if(existing){
            return res.status(500).send({
                success : false ,
                message : 'Email Already Registered please login'
            })
        }

        // hashing password
        const hashedPassword = await hashPassword(password) ;

        console.log("message 21")

        // hashing security anser ;

        const hashedAnswer = await hashPassword(security.answer) ;

        // create new user

        const user = await userModel.create({
            userName,
            email,
            password: hashedPassword,
            security: {
                question: security.question,
                answer: hashedAnswer
            },
            phone: phone || null,
            address: address || [],
        });

        const { password: omittedPassword, security: omittedSecurity, ...safeUser } = user.toObject();
        res.status(201).send({
            success : true ,
            message : "Successfully Registered" ,
            user: safeUser
        });
    }
    catch(error){
        console.log(error)
        res.status(500).send({
            success : false ,
            message : "Error In Register API" ,
            error
        })
    }
};


const loginController = async (req , res) => {
    console.log("message 3")
    try{
        const {email , password} = req.body

        // validation
        if(!email || !password){
            return res.status(500).send({
                success : false ,
                message : 'Please Provide Email And Password Properly'
            })
        }

        // check user
        const user = await userModel.findOne({email}) ;

        if(!user){
            return res.status(404).send({
                success : false ,
                message : "Not Registered Email. Registered First"
            });
        }

        // check user password | compare password
        const isMatch = await bcrypt.compare(password , user.password ) ;

        if(!isMatch){
            return res.status(500).send({
                success : false ,
                message : "User Not Found OR Password Mismatch"
            }) ;
        }

        console.log("message 32")


        const token = generateToken(user._id);

        const { password: omittedPassword, security: omittedSecurity, ...safeUser } = user.toObject();

        console.log("message 33")
        res.status(200).send({
            success : true ,
            message : "Login Sucessfully" ,
            token ,
            user: safeUser
        })

    }
    catch(error){
        console.log(error)
        res.status(500).send({
            success : false ,
            message : "Error In Register API" ,
            error
        })
    }
};

module.exports = {registerController, loginController} ;
