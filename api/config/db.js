
const mongoose = require("mongoose")  ;
const colors = require("colors") ;


const connectDb = async () => {
    try{
        if (!process.env.MONGO_URL) {
            throw new Error("MONGO_URL is not defined in environment variables");
        } else {
            console.log("MONGO_URL is correctly set.".white);
        }

        await mongoose.connect(process.env.MONGO_URL)
        console.log(`Connected To database ${mongoose.connection.host}`.bgWhite)
    }
    catch(error){
        throw error;
    }
};


module.exports = connectDb ;
