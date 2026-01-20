import { useNavigate } from "react-router-dom";
import "../styles/NotFound/NotFound.css";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="notfound">
      <div className="notfound-box">
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>
          Sorry, the page you are looking for does not exist or has been moved.
          Let’s get you back to a safe place.
        </p>

        <button className="notfound-btn" onClick={() => navigate("/")}>
          Go to Home
        </button>
      </div>
    </div>
  );
}

export default NotFound;
