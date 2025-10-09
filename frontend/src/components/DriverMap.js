import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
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

export default function DriverMap() {
  const { driverID } = useParams();
  const [truck, setTruck] = useState(null);
  const [branches, setBranches] = useState([]);

  const defaultCenter = [6.9271, 79.8612]; // Colombo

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

  const position = truck?.currentLocation
    ? [truck.currentLocation.coordinates[1], truck.currentLocation.coordinates[0]]
    : defaultCenter;

  return (
    <div style={{ position: "relative" }}>
      <MapContainer center={position} zoom={12} style={{ height: "100vh", width: "100%" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* Branches */}
        {branches.map(b => {
          const coords = b.location?.coordinates;
          if (!coords) return null;
          const [lon, lat] = coords;
          return (
            <Marker key={b._id} position={[lat, lon]} icon={branchIcon}>
              <Popup>{b.name}</Popup>
            </Marker>
          );
        })}

        {/* Driver's Truck */}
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

      </MapContainer>

      {!truck && (
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            zIndex: 1000,
            background: "white",
            padding: "6px 12px",
            borderRadius: "8px",
          }}
        >
          No assigned truck today
        </div>
      )}
    </div>
  );
}
