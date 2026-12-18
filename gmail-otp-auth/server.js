require("dotenv").config();
const express=require("express");
const cors=require("cors");
const router = require("./controllers/authcontroller");
const connectDB = require("./config/db");
const authMiddleware = require("./middlewares/authMiddleware");
const User = require("./models/user");
const app=express();
app.use(cors({
    origin: "http://localhost:5173"
}));
app.use(express.json());


// authentication routes
app.use("/api/auth",router)

// profile
app.get("/api/profile",authMiddleware,async(req,res)=>{
    try{

        const user=await User.findById(req.user.id).select("-password");
       if(!user){
        return res.status(404).json({
            message:"user not found"
        })
       }
       const userData = user.toObject();
       userData.isVerified = userData.isverified;
       res.json({
        success:true,
        user: userData
       })
    }catch(err){
    res.status(500).json({
        message:"server error"
    })
    }
})






const port=process.env.PORT||5000;

const startServer = async () => {
    try {
        await connectDB();
        app.listen(port, () => {
            console.log(`server is running on port ${port}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exitCode = 1;
    }
};

startServer();
