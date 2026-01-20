import "../styles/Loading/FullPageLoader.css";

function FullPageLoader({ text = "Loading, please wait..." }) {
  return (
    <div className="loader-overlay">
      <div className="loader-box">
        <div className="spinner"></div>
        <p>{text}</p>
      </div>
    </div>
  );
}

export default FullPageLoader;
