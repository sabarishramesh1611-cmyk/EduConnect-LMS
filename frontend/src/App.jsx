import { useState } from "react";
import axios from "axios";
import "./App.css";
import Dashboard from "./Dashboard";
import InstructorDashboard from "./InstructorDashboard";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email: email,
          password: password,
        }
      );

      localStorage.setItem("token", response.data.token);

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      setIsLoggedIn(true);

      alert("Login Successful! Welcome " + response.data.user.name);

    } catch (error) {
      alert(
        error.response?.data?.message || "Login failed. Please try again."
      );
    }
  };

  // Role Based Dashboard
  if (isLoggedIn) {
    const loggedInUser = JSON.parse(
      localStorage.getItem("user") || "null"
    );

    if (loggedInUser?.role === "instructor") {
      return <InstructorDashboard />;
    }

    return <Dashboard />;
  }

  return (
    <div className="login-container">

      <div className="login-card">

        <div className="logo">
          <h1>Edu<span>Connect</span></h1>
          <p>Learn. Grow. Achieve.</p>
        </div>

        <h2>Welcome Back!</h2>
        <p className="subtitle">Login to continue your learning journey.</p>

        <form onSubmit={handleLogin}>

          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="forgot-password">
            <a href="#">Forgot Password?</a>
          </div>

          <button type="submit" className="login-btn">
            Login
          </button>

        </form>

        <p className="signup-text">
          Don't have an account? <a href="#">Sign Up</a>
        </p>

      </div>

    </div>
  );
}

export default App;