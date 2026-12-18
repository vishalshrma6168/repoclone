import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

function ResetPassword() {

    const navigate = useNavigate();

    const email = sessionStorage.getItem("resetEmail") || "";

    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleReset = async (e) => {

        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {

            const res = await API.post("/auth/reset-password", {
                email,
                otp,
                newPassword
            });

            sessionStorage.removeItem("resetEmail");

            setMessage(res.data.message);

            navigate("/login");

        } catch (error) {

            setMessage(
                error.response?.data?.message || "Password reset failed"
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="auth-container">

            <form className="auth-card" onSubmit={handleReset}>

                <h2>Reset Password</h2>

                <p>Enter OTP and your new password</p>

                <input
                    type="text"
                    placeholder="6 Digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    inputMode="numeric"
                    required
                />

                <input
                    type="password"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={8}
                    required
                />

                <button disabled={loading || !email}>
                    {loading ? "Updating..." : "Reset Password"}
                </button>

                {message && <p className="message">{message}</p>}

                <Link to="/login">Back to Login</Link>

            </form>

        </div>
    );
}

export default ResetPassword;