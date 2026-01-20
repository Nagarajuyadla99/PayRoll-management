import { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import "../styles/Register/Register.css";
import FullPageLoader from "../Loading/FullPageLoader";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    age: "",
    email: "",
    salary: "",
    role: "",
    password: ""
  });

  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading , setLoading] = useState(false);

  // ================= FRONTEND VALIDATION ================
  const validate = () => {
    const newErrors = {};

    if (!form.name.trim() || form.name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    }

    if (!/^[A-Za-z ]+$/.test(form.name.trim())) {
      newErrors.name = "Name can contain only letters and spaces";
    }

    if (!form.age || form.age < 18 || form.age > 65) {
      newErrors.age = "Age must be between 18 and 65";
    }

    if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email)) {
      newErrors.email = "Invalid email address";
    }

    if (form.salary && form.salary < 0) {
      newErrors.salary = "Salary cannot be negative";
    }

    if (!form.password || form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ================= SUBMIT HANDLER =================
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!validate()) return;

    try {
      await api.post("/workers/", {
        name: form.name.trim(),
        age: Number(form.age),
        email: form.email.trim(),
        salary: Number(form.salary || 0),
        role: form.role || "employee",
        password: form.password
      });
      navigate("/dashboard");
    } catch (err) {
      if (err.response?.data?.detail) {
        const detail = err.response.data.detail;
        setError(typeof detail === "string" ? detail : JSON.stringify(detail, null, 2));
      } else {
        setError("Registration failed");
      }
    }
    finally{setLoading(false);}
  };

  return (
    <>
    {loading && <FullPageLoader text="Registering new worker..." />}
    <div className="register-page">
      <form className="register-card" onSubmit={submit}>
        <h2 className="register-title">Register New Worker</h2>
        <p className="register-subtitle">
          Fill in the details below to create a new worker account
        </p>

        {error && <pre className="register-error">{error}</pre>}

        <label className="register-label">Name</label>
        <input
          className="register-input"
          value={form.name}
          onChange={e =>
            setForm({ ...form, name: e.target.value.replace(/[^A-Za-z ]/g, "") })
          }
          required
        />
        {errors.name && <p className="field-error">{errors.name}</p>}

        <label className="register-label">Age</label>
        <input
          className="register-input"
          type="number"
          value={form.age}
          onChange={e => setForm({ ...form, age: e.target.value })}
          required
        />
        {errors.age && <p className="field-error">{errors.age}</p>}

        <label className="register-label">Email</label>
        <input
          className="register-input"
          type="email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          required
        />
        {errors.email && <p className="field-error">{errors.email}</p>}

        <label className="register-label">Salary</label>
        <input
          className="register-input"
          type="number"
          value={form.salary}
          onChange={e => setForm({ ...form, salary: e.target.value })}
        />

        <label className="register-label">Role</label>
        <input
          className="register-input"
          value={form.role}
          onChange={e => setForm({ ...form, role: e.target.value })}
        />

        <label className="register-label">Password</label>
        <input
          className="register-input"
          type="password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          required
        />
        {errors.password && <p className="field-error">{errors.password}</p>}

        <div className="register-actions">
          <button className="btn-primary" disabled={loading} >Register</button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate("/dashboard")}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
    </>
  );
}

export default Register;
