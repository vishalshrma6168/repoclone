import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function Login() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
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

    const handleLogin = async (e) => {

        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {

            const res = await API.post("/auth/login", form);

            localStorage.setItem("token", res.data.token);

            localStorage.setItem(
                "user",
                JSON.stringify(res.data.user)
            );

            navigate("/dashboard");

        } catch (error) {

            setMessage(
                error.response?.data?.message || "Login failed"
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="auth-container">

            <form className="auth-card" onSubmit={handleLogin}>

                <h2>Welcome Back</h2>

                <p>Login to your account</p>

                <label>Gmail Address</label>

                <input
                    type="email"
                    name="email"
                    placeholder="Enter Gmail"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <label>Password</label>

                <input
                    type="password"
                    name="password"
                    placeholder="Enter password"
                    value={form.password}
                    onChange={handleChange}
                    required
                />

                <div className="forgot">
                    <Link to="/forgot-password">
                        Forgot Password?
                    </Link>
                </div>

                <button disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>

                {message && <p className="message">{message}</p>}

                <p>
                    Don't have an account?
                    <Link to="/register"> Register</Link>
                </p>

            </form>

        </div>
    );
}

export default Login;