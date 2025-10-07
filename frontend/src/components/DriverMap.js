import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import axios from "axios";

// Custom icons
const truckIcon = L.icon({
  iconUrl: "/images/truck.png",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

const branchIcon = L.icon({
  iconUrl: "/branch.png",
  iconSize: [35, 35],
  iconAnchor: [17, 35],
});

function DriverMap() {
  const { driverID } = useParams();
  const [truck, setTruck] = useState(null);
  const [branches, setBranches] = useState([]);
  const mapRef = useRef(null);

  // 1️⃣ Initialize map
  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map("map").setView([0, 0], 2);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(mapRef.current);
    }
  }, []);

  // 2️⃣ Fetch assigned truck
  useEffect(() => {
    if (!driverID) return;

    const fetchTruck = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/assigned-trucks/driver/${driverID}`
        );

        if (res.data.success && res.data.truck) {
          setTruck(res.data.truck); // truck may or may not have currentLocation yet
        } else {
          alert("No assigned truck today");
        }
      } catch (err) {
        console.error("Error fetching assigned truck:", err);
        alert("Error fetching assigned truck");
      }
    };

    fetchTruck();
  }, [driverID]);

  // 3️⃣ Get browser location and update truck
  useEffect(() => {
    if (!truck) return;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;

          // Update truck marker locally
          setTruck((prev) => ({
            ...prev,
            currentLocation: { coordinates: [longitude, latitude] },
          }));

          // Update backend
          try {
            await axios.post("http://localhost:5000/socket/send-location", {
              truckID: truck._id,
              lat: latitude,
              lon: longitude,
            });
          } catch (err) {
            console.error("Error updating truck location:", err);
          }

          // Center map on driver
          if (mapRef.current) {
            mapRef.current.setView([latitude, longitude], 14);
          }
        },
        (err) => console.error("Geolocation error:", err),
        { enableHighAccuracy: true }
      );
    } else {
      console.warn("Geolocation not supported");
    }
  }, [truck?._id]); // only depends on truck._id

  // 4️⃣ Render markers
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear previous markers
    mapRef.current.eachLayer((layer) => {
      if (layer instanceof L.Marker) layer.remove();
    });

    // Branch markers
    branches.forEach((branch) => {
      if (branch.location?.coordinates) {
        L.marker(
          [branch.location.coordinates[1], branch.location.coordinates[0]],
          { icon: branchIcon }
        )
          .bindPopup(`<b>${branch.branchName}</b><br>${branch.branchAddress}`)
          .addTo(mapRef.current);
      }
    });

    // Truck marker
    if (truck?.currentLocation?.coordinates) {
      const [lon, lat] = truck.currentLocation.coordinates;
      L.marker([lat, lon], { icon: truckIcon })
        .bindPopup(`<b>Truck: ${truck.plateNo}</b><br>Status: ${truck.status}`)
        .addTo(mapRef.current)
        .openPopup();

      mapRef.current.setView([lat, lon], 14);
    }
  }, [truck, branches]);

  return <div id="map" style={{ height: "100vh", width: "100%" }}></div>;
}

export default DriverMap;
