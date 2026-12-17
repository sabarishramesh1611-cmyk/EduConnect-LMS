import { useState } from "react";
import axios from "axios";
import "./App.css";
import { API_URL } from "./config";

import Dashboard from "./Dashboard";
import InstructorDashboard from "./InstructorDashboard";
import AdminDashboard from "./AdminDashboard";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [selectedRole, setSelectedRole] = useState("student");
  const [isSignup, setIsSignup] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        `${API_URL}/api/auth/login`,
        { email, password }
      );

      const loggedInUser = response.data.user;

      if (loggedInUser.role !== selectedRole) {
        alert("Please select the correct account type.");
        return;
      }

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(loggedInUser));

      setIsLoggedIn(true);

      alert("Login Successful! Welcome " + loggedInUser.name);

    } catch (error) {
      alert(error.response?.data?.message || "Login failed.");
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (selectedRole === "admin") {
      alert("Admin registration is not allowed.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/api/auth/register`,
        {
          name,
          email,
          password,
          role: selectedRole
        }
      );

      alert(response.data.message || "Registration Successful!");

      setIsSignup(false);
      setPassword("");
      setConfirmPassword("");
      setName("");

    } catch (error) {
      alert(error.response?.data?.message || "Registration failed.");
    }
  };

  if (isLoggedIn) {
    const loggedInUser = JSON.parse(
      localStorage.getItem("user") || "null"
    );

    if (loggedInUser?.role === "admin") {
      return <AdminDashboard />;
    }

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
          <p>LEARNING PLATFORM</p>
        </div>

        <h2>{isSignup ? "Create Account" : "Welcome Back!"}</h2>

        <p className="subtitle">
          {isSignup
            ? "Join EduConnect and start your journey."
            : "Select your account type to continue."}
        </p>

        <div className="role-selection">

          <button
            type="button"
            className={`role-option ${selectedRole === "student" ? "active" : ""}`}
            onClick={() => setSelectedRole("student")}
          >
            <span className="role-icon">🎓</span>
            <span>Student</span>
            <small>Learn and grow</small>
          </button>

          <button
            type="button"
            className={`role-option ${selectedRole === "instructor" ? "active" : ""}`}
            onClick={() => setSelectedRole("instructor")}
          >
            <span className="role-icon">👨‍🏫</span>
            <span>Instructor</span>
            <small>Teach and guide</small>
          </button>

          {!isSignup && (
            <button
              type="button"
              className={`role-option ${selectedRole === "admin" ? "active" : ""}`}
              onClick={() => setSelectedRole("admin")}
            >
              <span className="role-icon">🛡️</span>
              <span>Admin</span>
              <small>Manage platform</small>
            </button>
          )}

        </div>

        <h3 className="login-heading">
          {isSignup
            ? `${selectedRole === "student" ? "Student" : "Instructor"} Registration`
            : `${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Login`}
        </h3>

        <form onSubmit={isSignup ? handleSignup : handleLogin}>

          {isSignup && (
            <div className="input-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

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

          {isSignup && (
            <div className="input-group">
              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}

          {!isSignup && (
            <div className="forgot-password">
              <a href="#">Forgot Password?</a>
            </div>
          )}

          <button type="submit" className="login-btn">
            {isSignup ? "Create Account" : `Login as ${selectedRole}`}
          </button>

        </form>

        {selectedRole !== "admin" && (
          <p className="signup-text">
            {isSignup
              ? "Already have an account?"
              : "Don't have an account?"}

            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setIsSignup(!isSignup);
                setPassword("");
                setConfirmPassword("");
              }}
            >
              {isSignup ? " Login" : " Sign Up"}
            </a>
          </p>
        )}

      </div>
    </div>
  );
}

export default App;