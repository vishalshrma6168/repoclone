import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function VerifyOTP() {

    const navigate = useNavigate();

    const email = sessionStorage.getItem("verifyEmail") || "";

    const [otp, setOtp] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleVerify = async (e) => {

        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {

            const res = await API.post(
                "/auth/verify-registration",
                { email, otp }
            );

            sessionStorage.removeItem("verifyEmail");

            setMessage(res.data.message);

            navigate("/login");

        } catch (error) {

            setMessage(
                error.response?.data?.message || "OTP verification failed"
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="auth-container">

            <form className="auth-card" onSubmit={handleVerify}>

                <h2>Verify Your Email</h2>

                <p>OTP sent to {email}</p>

                <label>Enter 6 Digit OTP</label>

                <input
                    type="text"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    inputMode="numeric"
                    required
                />

                <button disabled={loading || !email}>
                    {loading ? "Verifying..." : "Verify OTP"}
                </button>

                {message && <p className="message">{message}</p>}

                <Link to="/register">Back to Register</Link>

            </form>

        </div>
    );
}

export default VerifyOTP;