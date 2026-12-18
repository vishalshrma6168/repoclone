const mongoose=require("mongoose")
const connectDB=async()=>{
    if (!process.env.MONGO_URL) {
      throw new Error("MONGO_URL is not configured in the environment");
    }

    await mongoose.connect(process.env.MONGO_URL);
    console.log("mongodb connected successfully");
}
module.exports=connectDB;
