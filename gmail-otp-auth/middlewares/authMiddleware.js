const jwt =require("jsonwebtoken")
const authMiddleware=(req,res,next)=>{
    try{
    const authheader=req.headers.authorization;
    if(!authheader||!authheader.startsWith("Bearer ")){
        return res.status(401).json({
            message:"authorization token required"
        })

    }

    const token=authheader.split(" ")[1]
    const decoded=jwt.verify(
        token,
        process.env.JWT_SECRET
    )
    req.user=decoded;

    next()

    }catch(err){
        return res.status(401).json({
            message:"invalid or expired token"
        })
    }
}

module.exports=authMiddleware
