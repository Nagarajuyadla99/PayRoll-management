import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import "../styles/Delete/Deleteworker.css"
function DeleteWorker() {
  const { id } = useParams();
  const navigate = useNavigate();

  const deleteWorker = async () => {
    try {
      await api.delete(`/workers/${id}`);
      navigate("/dashboard");
    } catch (err) {
      alert("Failed to delete worker");
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h2 className="title">Delete Worker</h2>

        <p className="text">
          Are you sure you want to delete this worker?
          <br />
          <b>This action cannot be undone.</b>
        </p>

        <div className="actions">
          <button className="danger" onClick={deleteWorker}>
            Yes, Delete
          </button>
          <button
            className="secondary"
            onClick={() => navigate("/dashboard")}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}


export default DeleteWorker;
