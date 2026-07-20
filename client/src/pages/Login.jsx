import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { loginUser } from "../api/auth";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const handleChange = (e) => {
      setFormData({
    ...formData,
    [e.target.name]: e.target.value,
});
};

const handleSubmit = async (e) => {
    e.preventDefault();
    
  try {
    const { data } = await loginUser(formData);

    localStorage.setItem("token", data.jwtToken);
    localStorage.setItem("name", data.name);
    localStorage.setItem("email", data.email);
    localStorage.setItem("role", data.role);

    toast.success("Login successful!");

    navigate("/admin/dashboard");
  } catch (err) {
    toast.error(
        err.response?.data?.message || "Login failed"
    );
  }
};
return (
  <div
    style={{
      height: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#f5f7fb",
    }}
  >
    <form
      onSubmit={handleSubmit}
      style={{
        width: "350px",
        background: "#fff",
        padding: "30px",
        borderRadius: "10px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
        Admin Login
      </h2>

      <input
        type="email"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "15px",
          border: "1px solid #ccc",
          borderRadius: "6px",
        }}
      />

      <input
        type="password"
        name="password"
        placeholder="Password"
        value={formData.password}
        onChange={handleChange}
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "20px",
          border: "1px solid #ccc",
          borderRadius: "6px",
        }}
      />

      <button
        type="submit"
        style={{
          width: "100%",
          padding: "12px",
          background: "#6C63FF",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        Login
      </button>
      <p style={{ textAlign: "center", marginTop: "15px" }}>
  Don't have an account?{" "}
  <span
    onClick={() => navigate("/signup")}
    style={{
      color: "#6C63FF",
      cursor: "pointer",
      fontWeight: "600",
    }}
  >
    Create Account
  </span>
</p>
    </form>
  </div>
);
}