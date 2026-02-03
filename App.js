import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login/Login";
import Dashboard from "./Dashboard/Dashboard";
import Register from "./Register/Register";
import EditWorker from "./Edit/EditWorker";
import DeleteWorker from "./Delete/DeleteWorker";
import Home from "./Home/Home";
import About from "./About/About"
import NotFound from "./NotFound/NotFound";
import Navbar from "./Navbar/Navbar";
import LeaveModule from "./reactapp/src/Leave/LeaveModule";

function App() {
  const isLoggedIn = !!localStorage.getItem("token");

  return (
    <>
    
    <Router>
      <Navbar />
      <Routes>
      
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
        
       
        <Route
          path="/login"
          element={isLoggedIn ? <Navigate to="/dashboard" /> : <Login />}
        />

        
        <Route
          path="/dashboard"
          element={isLoggedIn ? <Dashboard /> : <Navigate to="/login" />}
        />

        
        <Route
          path="/register"
          element={isLoggedIn ? <Register /> : <Navigate to="/login" />}
        />

        
        <Route
          path="/workers/:id/edit"
          element={isLoggedIn ? <EditWorker /> : <Navigate to="/login" />}
        />

        
        <Route
          path="/workers/:id/delete"
          element={isLoggedIn ? <DeleteWorker /> : <Navigate to="/login" />}
        />

      </Routes>
    </Router>
    </>
  );
}

export default App;
