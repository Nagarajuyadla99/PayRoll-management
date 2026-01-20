import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import FullPageLoader from "../Loading/FullPageLoader";
import  "../styles/Login/Login.css";


export default function Login() {
  const [form, setForm] = useState({ name: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    

    try {
      const res = await api.post("/workers/login/", form);
     localStorage.setItem("token", res.data.access_token);
window.location.href = "/dashboard";

    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
      
    }
     finally {
    setLoading(false);
  }
   
  };

  return (
    <>
    {loading && <FullPageLoader text="Authenticating user..." />}
    <div className="page">
      <form className="card" onSubmit={handleSubmit}>
        <h2 className="title">Employee Login</h2>
        <p className="subtitle">
          Sign in to access your dashboard
        </p>

        {error && <div className="error">{error}</div>}

        <label className="label">Name</label>
        <input
          className="input"
          name="name"
          placeholder="Enter your name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <label className="label">Password</label>
        <input
          className="input"
          name="password"
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button className="primaryBtn" type="submit" disabled={loading}>
          Login
        </button>
      </form>
    </div>
    </>
  );
}

