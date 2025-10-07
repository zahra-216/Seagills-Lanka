import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import DriverMap from "./components/DriverMap";
import Login from "./components/Testlogin"; // <-- use the new filename

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/driver-map/:driverID" element={<DriverMap />} />
        <Route path="*" element={<div>Page Not Found</div>} />
      </Routes>
    </Router>
  );
}

export default App;