import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import FullPageLoader from "../Loading/FullPageLoader";
function EditWorker() {
  const { id } = useParams();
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
  const [loading, setLoading] = useState(false);

  // ================= FETCH WORKER DATA =================
  useEffect(() => {
    api.get(`/workers/${id}`)
      .then(res => {
        setForm({
          name: res.data.name || "",
          age: res.data.age || "",
          email: res.data.email || "",
          salary: res.data.salary || "",
          role: res.data.role || "",
          password: ""
        });
      })
      .catch(() => navigate("/dashboard"));
  }, [id, navigate]);

  // ================= FRONTEND VALIDATION =================
  const validate = () => {
    const newErrors = {};

    if (!form.name.trim() || form.name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    } else if (!/^[A-Za-z ]+$/.test(form.name.trim())) {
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

    if (form.password && form.password.length > 0 && form.password.length < 6) {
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
      await api.put(`/workers/${id}`, {
        name: form.name.trim(),
        age: Number(form.age),
        email: form.email.trim(),
        salary: Number(form.salary || 0),
        role: form.role || "employee",
        password: form.password || undefined // only send if new password provided
      });

      navigate("/dashboard");
    } catch (err) {
      if (err.response?.data?.detail) {
        const detail = err.response.data.detail;
        setError(typeof detail === "string" ? detail : JSON.stringify(detail, null, 2));
      } else {
        setError("Update failed");
      }
    }
    finally{setLoading(false);}
  };

  return (
    <>    {loading && <FullPageLoader text="Updating worker details..." />}
    <div className="page">
      <form className="card" onSubmit={submit}>
        <h2 className="title">Edit Employee</h2>

        {error && <pre className="error">{error}</pre>}

        {/* NAME */}
        <input
          className="input"
          type="text"
          placeholder="Name"
          value={form.name}
          onChange={e =>
            setForm({ ...form, name: e.target.value.replace(/[^A-Za-z ]/g, "") })
          }
        />
        {errors.name && <p className="fieldError">{errors.name}</p>}

        {/* AGE */}
        <input
          className="input"
          type="number"
          placeholder="Age"
          value={form.age}
          onChange={e => setForm({ ...form, age: e.target.value })}
        />
        {errors.age && <p className="fieldError">{errors.age}</p>}

        {/* EMAIL */}
        <input
          className="input"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
        />
        {errors.email && <p className="fieldError">{errors.email}</p>}

        {/* SALARY */}
        <input
          className="input"
          type="number"
          placeholder="Salary"
          value={form.salary}
          onChange={e => setForm({ ...form, salary: e.target.value })}
        />
        {errors.salary && <p className="fieldError">{errors.salary}</p>}

        {/* ROLE */}
        <input
          className="input"
          placeholder="Role"
          value={form.role}
          onChange={e => setForm({ ...form, role: e.target.value })}
        />

        {/* PASSWORD */}
        <input
          className="input"
          type="password"
          placeholder="New Password "
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
        />
        {errors.password && <p className="fieldError">{errors.password}</p>}

        {/* ACTIONS */}
        <div className="actions">
          <button className="primary" disabled={loading}>Update</button>
          <button
            type="button"
            className="secondary"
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




export default EditWorker;
