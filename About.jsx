import "../styles/About/About.css";
import { useNavigate } from "react-router-dom";

function About() {
  const navigate = useNavigate();
  return (
    <div className="about">
      
      <section className="about-hero">
        <div>
          <h1>About Vidyayug Software Solutions</h1>
          <p>
            A trusted technology partner delivering innovative, scalable, and
            reliable software solutions since 2008.
          </p>
          <p>📍 Hyderabad, India</p>
          <p>📞 +91 98765 43210</p>
          
          <p><button className="btn btn-primary" onClick={() => navigate("/")}>
           Home
          </button></p>
          
        </div>
      </section>

      
      <section className="about-section">
        <h2>Our Story</h2>
        <p>
          Vidyayug Software Solutions was founded in 2008 with a clear vision to
          empower businesses through cutting-edge software technology. What
          started as a small team of passionate developers in Hyderabad has grown
          into a trusted software solutions provider serving clients across
          industries.
        </p>
        <p>
          We believe in innovation, integrity, and continuous improvement. Our
          solutions are designed to be secure, scalable, and tailored to meet
          real-world business challenges.
        </p>
      </section>

     
      <section className="about-section light">
        <h2>Why Choose Vidyayug?</h2>

        <div className="highlights">
          <div className="highlight-card">
            <h3>15+ Years of Experience</h3>
            <p>
              Successfully delivering enterprise-grade software solutions since
              2008.
            </p>
          </div>

          <div className="highlight-card">
            <h3>Skilled Professionals</h3>
            <p>
              A team of experienced developers, designers, and architects driven
              by excellence.
            </p>
          </div>

          <div className="highlight-card">
            <h3>Customer-Centric Approach</h3>
            <p>
              We focus on understanding business goals and delivering measurable
              results.
            </p>
          </div>
        </div>
      </section>

      
      <section className="about-section">
        <h2>Company Information</h2>

        <div className="info-grid">
          <div className="info-box">
            <h4>Founded</h4>
            <p>2008</p>
          </div>

          <div className="info-box">
            <h4>Head Office</h4>
            <p>
              Vidyayug Software Solutions<br />
              Jubilee Hills, Road No. 5<br />
              Hyderabad, Telangana, India
            </p>
          </div>

          <div className="info-box">
            <h4>Contact</h4>
            <p>📞 +91 98765 43210</p>
            <p>✉️ info@vidyayugsoft.com</p>
          </div>

          <div className="info-box">
            <h4>Online Presence</h4>
            <p>
              🌐 <a href="#">www.vidyayugsoft.com</a>
            </p>
            <p>
              💼 <a href="#">www.linkedin.com/company/vidyayug</a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
