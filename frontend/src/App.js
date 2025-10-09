import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import DriverMap from "./components/DriverMap";
import AdminMap from "./components/AdminMap";
import TestLogin from "./components/TestLogin";
import TruckList from "./components/TruckList"; // import the CRUD page

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<TestLogin />} />
        <Route path="/driver-map/:driverID" element={<DriverMap />} />
        <Route path="/admin-map" element={<AdminMap />} />
        <Route path="/trucks" element={<TruckList />} /> {/* new route */}
      </Routes>
    </Router>
  );
}

export default App;
