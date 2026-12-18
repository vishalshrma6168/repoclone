import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function Register() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleRegister = async (e) => {

        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {

            const res = await API.post("/auth/register", form);

            sessionStorage.setItem("verifyEmail", form.email);

            setMessage(res.data.message);

            navigate("/verify-otp");

        } catch (error) {

            setMessage(
                error.response?.data?.message || "Registration failed"
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="auth-container">

            <form className="auth-card" onSubmit={handleRegister}>

                <div className="logo">Create Account</div>

                <p className="subtitle">
                    Register with your Gmail account
                </p>

                <label>Full Name</label>

                <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={handleChange}
                    required
                />

                <label>Gmail Address</label>

                <input
                    type="email"
                    name="email"
                    placeholder="example@gmail.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <label>Password</label>

                <input
                    type="password"
                    name="password"
                    placeholder="Minimum 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                />

                <button disabled={loading}>
                    {loading ? "Sending OTP..." : "Register"}
                </button>

                {message && <p className="message">{message}</p>}

                <p>
                    Already have an account?
                    <Link to="/login"> Login</Link>
                </p>

            </form>

        </div>
    );
}

export default Register;