
const testUserController = async(req , res) => {
    try {
        res.status(200).send({
            success : true ,
            message : 'test User Data API'
        })
    }
    catch(error){
        console.log('error in test api' , error)
    }
} ;





module.exports = {testUserController} ;
