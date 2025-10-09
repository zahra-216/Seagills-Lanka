import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useParams } from "react-router-dom";
import "leaflet/dist/leaflet.css";

const truckIcon = new L.Icon({
  iconUrl: "/images/truck.png",
  iconSize: [45, 45],
  iconAnchor: [22, 45],
});
const branchIcon = new L.Icon({
  iconUrl: "/images/branch.png",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

// Component to fit map bounds dynamically
function FitMap({ truck, branches }) {
  const map = useMap();

  useEffect(() => {
    if (truck?.currentLocation) {
      // Center on truck if it exists
      const [lat, lon] = [
        truck.currentLocation.coordinates[1],
        truck.currentLocation.coordinates[0],
      ];
      map.setView([lat, lon], 15); // Zoom in on truck
    } else if (branches.length > 0) {
      // Fit bounds to all branches
      const bounds = L.latLngBounds(
        branches
          .filter(b => b.location?.coordinates)
          .map(b => [b.location.coordinates[1], b.location.coordinates[0]])
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [truck, branches, map]);

  return null;
}

export default function DriverMap() {
  const { driverID } = useParams();
  const [truck, setTruck] = useState(null);
  const [branches, setBranches] = useState([]);

  const fetchTruck = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/assigned-trucks/driver/${driverID}`);
      const data = await res.json();
      setTruck(data.success && data.truck ? data.truck : null);
    } catch (err) {
      console.error("Error fetching driver truck:", err);
    }
  };

  const fetchBranches = async () => {
    try {
      const res = await fetch("http://localhost:5000/branches");
      const data = await res.json();
      setBranches(data);
    } catch (err) {
      console.error("Error fetching branches:", err);
    }
  };

  useEffect(() => {
    fetchTruck();
    fetchBranches();
    const interval = setInterval(fetchTruck, 5000);
    return () => clearInterval(interval);
  }, [driverID]);

  return (
    <div style={{ position: "relative" }}>
      <MapContainer center={[6.9271, 79.8612]} zoom={12} style={{ height: "100vh", width: "100%" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* Branch markers */}
        {branches.map(b => {
          const coords = b.location?.coordinates;
          if (!coords) return null;
          const [lon, lat] = coords;
          return (
            <Marker key={b._id} position={[lat, lon]} icon={branchIcon}>
              <Popup>{b.branchName}</Popup>
            </Marker>
          );
        })}

        {/* Truck marker */}
        {truck && truck.currentLocation && (
          <Marker
            position={[
              truck.currentLocation.coordinates[1],
              truck.currentLocation.coordinates[0],
            ]}
            icon={truckIcon}
          >
            <Popup>
              <b>Plate No:</b> {truck.plateNo || "N/A"}<br/>
              <b>Colour:</b> {truck.colour || "N/A"}
            </Popup>
          </Marker>
        )}

        <FitMap truck={truck} branches={branches} />
      </MapContainer>

   {!truck && (
  <div
    style={{
      position: "absolute",
      top: "20px",
      left: "50%",
      transform: "translateX(-50%)",
      width: "90%",
      maxWidth: "600px",
      zIndex: 1000,
      background: "white",
      color: "#333",
      textAlign: "center",
      padding: "14px 20px",
      borderRadius: "16px",
      fontSize: "1.1rem",
      fontWeight: "600",
      boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
      backdropFilter: "blur(10px)",
      transition: "all 0.3s ease",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    }}
  >
    No assigned truck today
  </div>
)}



    </div>
  );
}
