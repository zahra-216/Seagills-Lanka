import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("RegisteredCustomer");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
      } else {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        // Role-based redirection
        const userRole = data.user.role;

        if (userRole === "DeliveryCoordinator") {
          navigate("/coordinator-dashboard");
        } else if (userRole === "Admin") {
          navigate("/admin-dashboard"); // Update this path as needed
        } else if (userRole === "StockManager") {
          navigate("/stock-dashboard"); // Update this path as needed
        } else if (userRole === "RegisteredCustomer") {
          navigate("/mainhome");
        } else {
          navigate("/mainhome"); // Default fallback
        }
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Try again.");
    }
  };

  return (
    <div className="login-container">
      <h1>Login</h1>
      {error && <p className="login-error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div>
          <label>Username:</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Role:</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="RegisteredCustomer">Registered Customer</option>
            <option value="Admin">Admin</option>
            <option value="StockManager">Stock Manager</option>
            <option value="DeliveryCoordinator">Delivery Coordinator</option>
          </select>
        </div>

        <button type="submit">Login</button>
      </form>

      <div className="login-links">
        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
        <p>
          <Link to="/forgot-password">Forgot Password?</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
