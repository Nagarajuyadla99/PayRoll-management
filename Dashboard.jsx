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
          <p>{workers.length || workers}</p>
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

       {/* 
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
        )} */}
 
        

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

      <div className="footer">
        <p>&copy; 2024 Company Name. All rights reserved.</p>
        <div className="footer-icons"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-google" viewBox="0 0 16 16">
  <path d="M15.545 6.558a9.4 9.4 0 0 1 .139 1.626c0 2.434-.87 4.492-2.384 5.885h.002C11.978 15.292 10.158
   16 8 16A8 8 0 1 1 8 0a7.7 7.7 0 0 1 5.352 2.082l-2.284 2.284A4.35
   4.35 0 0 0 8 3.166c-2.087 0-3.86 1.408-4.492 3.304a4.8 4.8 0 0 0 0 3.063h.003c.635 1.893 
   2.405 3.301 4.492 3.301 1.078 0 2.004-.276 2.722-.764h-.003a3.7 3.7 0 0 0 1.599-2.431H8v-3.08z"/>
</svg>    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor"
 class="bi bi-google-play" viewBox="0 0 16 16">
  <path d="M14.222 9.374c1.037-.61 1.037-2.137 0-2.748L11.528 5.04 8.32 8l3.207 2.96zm-3.595
   2.116L7.583 8.68 1.03 14.73c.201 1.029 1.36 1.61 2.303 1.055zM1 13.396V2.603L6.846 8zM1.03 
   1.27l6.553 6.05 3.044-2.81L3.333.215C2.39-.341 1.231.24 1.03 1.27"/>
</svg>     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor"
 class="bi bi-twitter-x" viewBox="0 0 16 16">
  <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0
   .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z"/>
</svg>    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor"
 class="bi bi-facebook" viewBox="0 0 16 16">
  <path d="M16 8.049c0-4.446-3.582-8.05-8-8.05C3.58 0-.002 3.603-.002 8.05c0 4.017 2.926 7.347 
  6.75 7.951v-5.625h-2.03V8.05H6.75V6.275c0-2.017 1.195-3.131 3.022-3.131.876 0 1.791.157 1.791
  .157v1.98h-1.009c-.993 0-1.303.621-1.303 1.258v1.51h2.218l-.354 2.326H9.25V16c3.824-.604 6.75-3.934 6.75-7.951"/>
</svg>    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" 
class="bi bi-github" viewBox="0 0 16 16">
  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.
  01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 
  1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02
  .08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92
  .08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 
  .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"/>
</svg></div>
      </div>

    </div>
  );
}

export default Dashboard;
