import { useNavigate } from "react-router-dom";
import "../styles/Home/Home.css";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home">
    
      <header className="hero">
        <h1>Vidyayug Software Solutions</h1>
        <p>
          Empowering the Future with Smart, Scalable & Secure Software Solutions
        </p>

        <div className="hero-buttons">
          <button className="btn btn-primary" onClick={() => navigate("/login")}>
            Login
          </button>
          <button
            className="btn btn-outline"
            onClick={() => navigate("/about")}
          >
            About Us
          </button>
        </div>
      </header>

      {/* ABOUT */}
      <section className="section">
        <h2>Who We Are</h2>
        <p>
          Vidyayug Software Solutions is a forward-thinking technology company
          focused on building powerful web applications, enterprise solutions,
          and secure backend systems using modern technologies.
        </p>
      </section>

      {/* SERVICES */}
      <section className="section light">
        <h2>Our Services</h2>

        <div className="services">
          <div className="service-card">
            <h3>Web Development</h3>
            <p>Modern, fast and responsive web applications.</p>
          </div>

          <div className="service-card">
            <h3>Backend APIs</h3>
            <p>Secure REST APIs using FastAPI and SQL databases.</p>
          </div>

          <div className="service-card">
            <h3>Enterprise Solutions</h3>
            <p>Custom software solutions for business automation.</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <p>© {new Date().getFullYear()} Vidyayug Software Solutions</p>
        <p>Building Tomorrow’s Technology Today</p>
      </footer>
    </div>
  );
}

export default Home;
