import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [driverID, setDriverID] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!driverID) {
      alert("Please enter a driver ID");
      return;
    }
    // Store driverID in localStorage for DriverMap to use
    localStorage.setItem("driverID", driverID);
    navigate("/driver-map");
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Driver Login (Test Only)</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Driver ID:
          <input
            type="text"
            value={driverID}
            onChange={(e) => setDriverID(e.target.value)}
            style={{ marginLeft: "1rem" }}
          />
        </label>
        <button type="submit" style={{ marginLeft: "1rem" }}>Go to Map</button>
      </form>
      <p>Enter the driver ID from MongoDB assigned-trucks collection.</p>
    </div>
  );
};

export default Login;
