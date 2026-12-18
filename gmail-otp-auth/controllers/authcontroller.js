
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/user");
const transporter = require("../config/mail");

const router = express.Router();

// Temporary OTP storage
const otpStore = new Map();

// Generate 6 digit OTP
function generateOTP() {
    return crypto.randomInt(100000, 1000000).toString();
}

// Hash OTP
function hashOTP(otp) {
    return crypto
        .createHash("sha256")
        .update(otp)
        .digest("hex");
}

// Generate JWT
function generateToken(user) {
    return jwt.sign(
        {
            id: user._id,
            email: user.email
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1d"
        }
    );
}

// Send OTP Email
async function sendEmailOTP(email, otp, purpose) {
    await transporter.sendMail({
        from: `"Gmail Auth System" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `${purpose} OTP Verification`,
        html: `
            <div style="font-family:Arial">
                <h2>Email Verification</h2>
                <h1 style="color:blue">${otp}</h1>
                <p>Your OTP expires in 5 minutes.</p>
                <p>Never share your OTP with anyone.</p>
            </div>
        `
    });
}

// REGISTER API
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        // Check existing user
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Check resend cooldown
        const pending = otpStore.get(normalizedEmail);

        if (pending && Date.now() < pending.resendAfter) {
            return res.status(429).json({
                success: false,
                message: "Please wait before requesting another OTP"
            });
        }

        // Generate OTP
        const otp = generateOTP();

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Send email
        await sendEmailOTP(
            normalizedEmail,
            otp,
            "Registration"
        );

        // Store OTP
        otpStore.set(normalizedEmail, {
            purpose: "register",
            name: name.trim(),
            password: hashedPassword,
            otpHash: hashOTP(otp),
            expires: Date.now() + 5 * 60 * 1000,
            resendAfter: Date.now() + 60 * 1000,
            attempts: 0
        });

        return res.status(200).json({
            success: true,
            message: "OTP sent to your Gmail. Please verify."
        });

    } catch (err) {
        console.error("Register Error:", err);

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });
    }
});

// VERIFY REGISTRATION OTP
router.post("/verify-register", async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const pending = otpStore.get(normalizedEmail);

        if (!pending || pending.purpose !== "register") {
            return res.status(400).json({
                success: false,
                message: "No pending registration found"
            });
        }

        if (Date.now() > pending.expires) {
            otpStore.delete(normalizedEmail);

            return res.status(400).json({
                success: false,
                message: "OTP expired. Register again."
            });
        }

        if (pending.attempts >= 5) {
            otpStore.delete(normalizedEmail);

            return res.status(429).json({
                success: false,
                message: "Too many incorrect OTP attempts"
            });
        }

        if (hashOTP(String(otp)) !== pending.otpHash) {
            pending.attempts++;

            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        // Create user after OTP verification
        const user = await User.create({
            name: pending.name,
            email: normalizedEmail,
            password: pending.password
        });

        // Remove OTP
        otpStore.delete(normalizedEmail);

        // Generate token
        const token = generateToken(user);

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (err) {
        console.error("OTP Verification Error:", err);

        return res.status(500).json({
            success: false,
            message: "OTP verification failed"
        });
    }
});

// verify reg otp
router.post("/verify-registration", async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            })
        }

        const normalizedEmail = email.trim().toLowerCase();
        const data = otpStore.get(normalizedEmail);
        if (!data || data.purpose !== "register") {
            return res.status(400).json({
                success: false,
                message: "No pending registration found"
            })
        }
        if (Date.now() > data.expires) {
            otpStore.delete(normalizedEmail);
            return res.status(400).json({
                success: false,
                message: "OTP expired. Register again."
            })
        }
        if (data.attempts >= 5) {
            otpStore.delete(normalizedEmail);
            return res.status(429).json({
                success: false,
                message: "Too many incorrect OTP attempts"
            })
        }

        const validOtp = hashOTP(String(otp)) === data.otpHash;
        if (!validOtp) {
            data.attempts++;
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            })
        }
        const user = await User.create({
            name: data.name,
            email: normalizedEmail,
            password: data.password,
            isverified: true
        })
        otpStore.delete(normalizedEmail);

        res.status(201).json({
            success: true,
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        })


    } catch (err) {
        console.error("Registration Error:", err);
        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
})


// login api
// router.post("/login", async (req, res) => {
//     try {
//         const { email, password } = req.body;
//         if (!email || !password) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Email and password are required"
//             })


//         }
//         const normalizedEmail = email.trim().toLowerCase();
//         const user = await User.findOne({ email: normalizedEmail });
//         if (!user) {
//             return res.status(404).json({
//                 success: false,
//                 message: "User not found"
//             })
//         }
//         if (!user.isverified) {
//             return res.status(403).json({
//                 success: false,
//                 message: "Email not verified"
//             })
//         }


//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Invalid password"
//             })
//         }
//         const token = generateToken(user);
//         res.status(200).json({
//             success: true,
//             message: "Login successful",
//             token,
//             user: {
//                 id: user._id,
//                 name: user.name,
//                 email: user.email
//             }
//         })
//     } catch (err) {
//         console.error("Login Error:", err);
//         res.status(500).json({
//             success: false,
//             message: "Login failed"
//         });
//     }
// }

// );

// LOGIN API
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        

        if (!user.isverified) {
            return res.status(403).json({
                success: false,
                message: "Email not verified"
            });
        }
          if (!user.password) {
            return res.status(400).json({
                success: false,
                message: "Password missing. Please register again."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid password"
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (err) {
        console.error("Login Error:", err);

        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
});

module.exports = router;

// forgot password--send otp

router.post("/forgot-password", async (req, res) => {
    try {

        const email  = String(req.body.email || "").trim().toLowerCase();

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            })
        }
        const user = await User.findOne({ email, isverified: true });
        if (!user) {
            return res.status(404).json({
                message: "User not found or email not verified"
            })
        }
        const existing = otpStore.get(email);
        if (existing && Date.now() < existing.resendAfter) {
            return res.status(429).json({
                message: "Please wait before requesting a new OTP"
            })
        }

        const otp = generateOTP();
        await sendEmailOTP(email, otp, "Password Reset");
        otpStore.set(email, {
            purpose: "reset",
            otpHash: hashOTP(otp),
            expires: Date.now() + 5 * 60 * 1000,
            resendAfter: Date.now() + 60 * 1000,
            attempts: 0
        })
        res.status(200).json({
            message: "OTP sent to your email. Please verify."
        })


    } catch (err) {
        console.error("Forgot Password Error:", err);
        res.status(500).json({
            message: "Failed to send OTP"
        });
    }
})


// reset password
router.post("/reset-password", async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                message: "all fields are required"
            })
        }
        if(newPassword.length < 8){
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            })
        }
        const normalizedEmail = String(email).trim().toLowerCase();
        const data = otpStore.get(normalizedEmail);
        if (!data || data.purpose !== "reset") {
            return res.status(400).json({
                message: "No pending password reset found"
            })
        }
        if (Date.now() > data.expires) {
            otpStore.delete(normalizedEmail);
            return res.status(400).json({
                message: "OTP expired. Request a new one."
            })
        }
        if (data.attempts >= 5) {
            otpStore.delete(normalizedEmail);
            return res.status(429).json({
                message: "Too many incorrect OTP attempts"
            })
        }
        const validOtp = hashOTP(String(otp)) === data.otpHash;
        if (!validOtp) {
            data.attempts++;
            return res.status(400).json({
                message: "Invalid OTP"
            })
        }
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            otpStore.delete(normalizedEmail);
            return res.status(404).json({
                message: "User not found"
            })
        }

        user.password = await bcrypt.hash(newPassword, 12);
        await user.save();
        otpStore.delete(normalizedEmail);
        res.status(200).json({
            message: "Password reset successful"
        })
    }
    catch (error) {
 res.status(500).json({
            message: "Password reset failed"
        })
    }
})


module.exports = router;
