import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import "../styles/Dashboard/Dashboard.css";
import FullPageLoader from "../Loading/FullPageLoader";

function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        const meRes = await api.get("/me");
        setMe(meRes.data);

        if (["admin", "manager"].includes(meRes.data.role)) {
          const workersRes = await api.get("/workers/");
          setWorkers(workersRes.data);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/");
        } else {
          setError("Failed to load dashboard data.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  if (loading) return <FullPageLoader text="Loading dashboard..." />;

  return (
    <div className="dashboard-page">
      {/* HEADER */}
      <div className="dashboard-header">
        <div>
          <h2>Employee Management System</h2>
          <p>
            Welcome, <b>{me.name}</b> ({me.role})
          </p>
        </div>

        {me.role === "admin" && (
          <button className="btn-primary" onClick={() => navigate("/register")}>
            + Register User
          </button>
        )}
      </div>

      {error && <div className="error-box">{error}</div>}

      {/* QUICK STATS */}
      <div className="stats-grid">
        <div className="stat-card">
          <h4>Total Employees</h4>
          <p>{workers.length || 1}</p>
        </div>
        <div className="stat-card">
          <h4>Active Projects</h4>
          <p>6</p>
        </div>
        <div className="stat-card">
          <h4>Company Rating</h4>
          <p>★★★★☆</p>
        </div>
        <div className="stat-card">
          <h4>Growth</h4>
          <p>+18%</p>
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="dashboard-grid">
        {/* EMPLOYEE PROFILE */}
        {me.role === "employee" && (
          <div className="dashboard-card">
            <h3>My Profile</h3>
            <div className="profile-grid">
              <div><b>ID:</b> {me.id}</div>
              <div><b>Email:</b> {me.email}</div>
              <div><b>Age:</b> {me.age}</div>
              <div><b>Role:</b> {me.role}</div>
              <div><b>Performance:</b> ★★★★☆</div>
              <div><b>Status:</b> Active</div>
            </div>

            <button
              className="btn-edit"
              onClick={() => navigate(`/workers/${me.id}/edit`)}
            >
              Edit Profile
            </button>
          </div>
        )}

        {/* WORKERS TABLE */}
        {["admin", "manager"].includes(me.role) && (
          <div className="dashboard-card">
            <h3>Workers</h3>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {workers.map((w) => (
                    <tr key={w.id}>
                      <td>{w.name}</td>
                      <td>{w.email}</td>
                      <td>{w.role}</td>
                      <td>
                        {me.role === "admin" && (
                          <>
                            <button
                              className="btn-edit"
                              onClick={() => navigate(`/workers/${w.id}/edit`)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn-delete"
                              onClick={() => navigate(`/workers/${w.id}/delete`)}
                              style={{ marginLeft: "8px" }}
                            >
                              Delete
                            </button>
                          </>
                        )}
                        {me.role === "manager" && me.id === w.id && (
                          <button
                            className="btn-edit"
                            onClick={() => navigate(`/workers/${w.id}/edit`)}
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
 
        

        {/* ANNOUNCEMENTS, ACHIEVEMENTS, VALUES CARDS */}
        <div className="announcement-cards">
          <div className="dashboard-card">
            <h3>Company Announcements</h3>
            <ul className="announcement-list">
              <li>📢 Performance reviews start April 1</li>
              <li>🎉 Annual company meet on March 15</li>
              <li>📄 New HR policy released</li>
              <li>🔒 Security audit completed successfully</li>
            </ul>
            <button className="btn-primary">View All</button>
          </div>

          <div className="dashboard-card">
            <h3>Company Achievements</h3>
            <ul>
              <li>🏆 ISO 27001 Certified</li>
              <li>🚀 15+ years of excellence</li>
              <li>🌍 Clients in 10+ countries</li>
              <li>💼 95% employee retention</li>
            </ul>
            <button className="btn-primary">Learn More</button>
          </div>

          <div className="dashboard-card">
            <h3>Company Values</h3>
            <p>
              Integrity, Innovation, Accountability, Customer Focus, and Continuous Growth.
            </p>
            <button className="btn-primary">Explore</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
