import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function ForgotPassword() {

    const [email, setEmail] = useState("");
    const [message, setMessage] = useState(""); 
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {

        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {

            const res = await API.post("/auth/forgot-password", {
                email
            });

            sessionStorage.setItem("resetEmail", email);

            setMessage(res.data.message);

            navigate("/reset-password");

        } catch (error) {

            setMessage(
                error.response?.data?.message || "Something went wrong"
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="auth-container">

            <form className="auth-card" onSubmit={handleSubmit}>

                <h2>Forgot Password</h2>

                <p>Enter your registered Gmail address</p>

                <input
                    type="email"
                    placeholder="Enter Gmail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <button disabled={loading}>
                    {loading ? "Sending..." : "Send Reset OTP"}
                </button>

                {message && <p className="message">{message}</p>}

                <Link to="/login">Back to Login</Link>

            </form>

        </div>
    );
}

export default ForgotPassword;