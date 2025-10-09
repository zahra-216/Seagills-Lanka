import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import io from "socket.io-client";
import "leaflet/dist/leaflet.css";

// Custom icons
const truckIcon = L.icon({
  iconUrl: "/images/truck.png",
  iconSize: [45, 45],
  iconAnchor: [22, 22],
});
const branchIcon = L.icon({
  iconUrl: "/images/branch.png",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

// Fit map to all markers
function FitBounds({ markers }) {
  const map = useMap();
  useEffect(() => {
    if (markers.length > 0) {
      const bounds = L.latLngBounds(markers);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [markers, map]);
  return null;
}

export default function AdminMap() {
  const [trucks, setTrucks] = useState([]);
  const [branches, setBranches] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const [truckRes, branchRes] = await Promise.all([
        fetch("http://localhost:5000/trucks"),
        fetch("http://localhost:5000/branches")
      ]);
      const truckData = await truckRes.json();
      const branchData = await branchRes.json();
      setTrucks(truckData);
      setBranches(branchData);
    };
    fetchData();

    // Realtime socket updates
    const socket = io("http://localhost:5000");
    socket.on("update-truck-location", ({ truckID, lat, lon, status }) => {
      setTrucks(prev =>
        prev.map(t =>
          t._id === truckID
            ? { ...t, currentLocation: { coordinates: [lon, lat] }, status }
            : t
        )
      );
    });
    return () => socket.disconnect();
  }, []);

  const markers = [
    ...trucks
      .filter(t => t.currentLocation?.coordinates)
      .map(t => [t.currentLocation.coordinates[1], t.currentLocation.coordinates[0]]),
    ...branches
      .filter(b => b.location?.coordinates)
      .map(b => [b.location.coordinates[1], b.location.coordinates[0]])
  ];

  const defaultCenter = [6.9271, 79.8612]; // Colombo

  return (
    <MapContainer center={defaultCenter} zoom={8} style={{ height: "100vh", width: "100%" }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {/* Branches */}
      {branches.map(b => {
        const coords = b.location?.coordinates;
        if (!coords) return null;
        const [lon, lat] = coords;
        return (
          <Marker key={b._id} position={[lat, lon]} icon={branchIcon}>
            <Popup><b>Branch:</b> {b.name}</Popup>
          </Marker>
        );
      })}

      {/* Trucks */}
      {/* Trucks */}
{trucks.map(t => {
  const coords = t.currentLocation?.coordinates;
  if (!coords) return null;
  const [lon, lat] = coords;
  return (
    <Marker key={t._id} position={[lat, lon]} icon={truckIcon}>
      <Popup>
        <b>Plate No:</b> {t.plateNo || t.truckNumber || "N/A"}<br/>
        <b>Colour:</b> {t.colour || "N/A"}<br/>
        <b>Status:</b> {t.status || "Idle"}
      </Popup>
    </Marker>
  );
})}

      <FitBounds markers={markers} />
    </MapContainer>
  );
}