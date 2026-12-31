import mongoose from "mongoose";

const connectDb=async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URL) 
        console.log("db connect");

    }catch(error){
        
        console.log("DB connection error:",error.message);


    }
}
export default connectDb
