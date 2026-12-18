import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Dashboard() {

    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const getProfile = async () => {

            try {

                const res = await API.get("/profile");

                setUser(res.data.user);

            } catch (error) {

                localStorage.removeItem("token");
                localStorage.removeItem("user");

                navigate("/login");

            } finally {

                setLoading(false);

            }
        };

        getProfile();

    }, [navigate]);

    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");

    };

    if (loading) {
        return <h2 className="loading">Loading Dashboard...</h2>;
    }

    return (
        <div className="dashboard">

            <div className="dashboard-card">

                <h1>Welcome to Dashboard</h1>

                {user && (
                    <>
                        <h2>Hello, {user.name}</h2>

                        <p>Email: {user.email}</p>

                        <p>
                            Email Status: {user.isVerified ? "Verified" : "Not Verified"}
                        </p>
                    </>
                )}

                <button onClick={logout}>
                    Logout
                </button>

            </div>

        </div>
    );
}

export default Dashboard;