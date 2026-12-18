const mongoose=require("mongoose")
const otpSchema=new mongoose.Schema({
    email:{
        type:String,
        required:true,
        lowercase:true
    },
    name:String,
    purpose:{
        type:String,
        enum:["register","login"],
        required:true
    },
    otpHash:{
        type:String,
        required:true
    },
    expiresAt:{
        type:Date,
        required:true
    },
    attempts:{
        type:Number,
        default:0
    }
},{timestamps:true});
otpSchema.index({expiresAt:1},{expireAfterSeconds:0});
module.exports=mongoose.model("otp",otpSchema);
