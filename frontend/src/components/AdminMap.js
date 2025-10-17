// src/pages/AdminMap.jsx
import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import io from "socket.io-client";
import "leaflet/dist/leaflet.css";
import "./AdminMap.css";

export default function AdminMap() {
  const mapRef = useRef(null);
  const socketRef = useRef(null);

  const [branches, setBranches] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [branchMarkers, setBranchMarkers] = useState({});
  const [truckMarkers, setTruckMarkers] = useState({});
  const [routeLayers, setRouteLayers] = useState({});
  const [filterType, setFilterType] = useState("none"); // none, truck, branch
  const [filterValue, setFilterValue] = useState("");

  // -----------------------------
  // Icons
  // -----------------------------
  const branchIcon = L.icon({
    iconUrl: "/images/branch.png",
    iconSize: [50, 50],
    iconAnchor: [25, 50],
  });
  const truckIcon = L.icon({
    iconUrl: "/images/truck.png",
    iconSize: [50, 50],
    iconAnchor: [25, 25],
  });

  // -----------------------------
  // Draw ORS route
  // -----------------------------
  const drawORSFeature = (feature, style) => {
    const coords = feature.geometry.coordinates.map((c) => [c[1], c[0]]);
    return L.polyline(coords, style);
  };

  // -----------------------------
  // Initialize Map & Socket
  // -----------------------------
  useEffect(() => {
    const map = L.map("map").setView([6.9271, 79.8612], 9);
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const socket = io("http://localhost:5000");
    socketRef.current = socket;

    // -----------------------------
    // Fetch branches
    // -----------------------------
    fetch("http://localhost:5000/api/branches")
      .then((res) => res.json())
      .then((data) => setBranches(data))
      .catch(console.error);

    // -----------------------------
    // Fetch trucks
    // -----------------------------
    fetch("http://localhost:5000/api/trucks")
      .then((res) => res.json())
      .then((data) => setTrucks(data))
      .catch(console.error);

    // -----------------------------
    // Socket truck updates
    // -----------------------------
    socket.on(
      "update-truck-location",
      ({ truckID, lat, lon, status, truckNumber, colour }) => {
        if (truckMarkers[truckID]) {
          truckMarkers[truckID].setLatLng([lat, lon]);
        } else {
          const marker = L.marker([lat, lon], { icon: truckIcon }).bindPopup(`
            <b>Truck Number:</b> ${truckNumber}<br>
            <b>Colour:</b> ${colour}<br>
            <b>Status:</b> ${status}<br>
          `).addTo(map);
          truckMarkers[truckID] = marker;
          setTruckMarkers({ ...truckMarkers });
        }
      }
    );

    return () => {
      map.remove();
      socket.disconnect();
    };
  }, []);

  // -----------------------------
// Render markers based on filter with smooth zoom
// -----------------------------
useEffect(() => {
  if (!mapRef.current || !branches || !trucks) return;
  const map = mapRef.current;

  // Remove existing markers
  Object.values(branchMarkers).forEach((m) => map.removeLayer(m));
  Object.values(truckMarkers).forEach((m) => map.removeLayer(m));

  const newBranchMarkers = {};
  const newTruckMarkers = {};

  // Filter logic
  let filteredBranches = branches;
  let filteredTrucks = trucks;

  if (filterType === "branch") {
    filteredBranches = branches.filter((b) => b._id === filterValue);
    filteredTrucks = trucks.filter((t) => t.branchID?._id === filterValue);
  } else if (filterType === "truck") {
    filteredTrucks = trucks.filter((t) => t.plateNo === filterValue);
    filteredBranches = branches.filter((b) =>
      filteredTrucks.some((t) => t.branchID?._id === b._id)
    );
  }

  const boundsGroup = [];

  // Render branch markers
  filteredBranches.forEach((branch) => {
    const coords = branch.location?.coordinates;
    if (!coords || coords.length !== 2) return;
    const [lon, lat] = coords;
    const marker = L.marker([lat, lon], { icon: branchIcon, title: branch.branchName }).addTo(map);
    newBranchMarkers[branch._id] = marker;
    boundsGroup.push([lat, lon]);

    marker.on("click", () => {
      fetch(`http://localhost:5000/api/routes?branchID=${branch._id}`)
        .then((r) => r.json())
        .then((routes) => showBranchRoutes(branch, routes))
        .catch(console.error);
    });
  });

  // Render truck markers
  filteredTrucks.forEach((truck) => {
    let coords = truck.currentLocation?.coordinates;
    if (!coords || coords.length !== 2) {
      coords = truck.branchID?.location?.coordinates || [79.8612, 6.9271];
    }
    const [lon, lat] = coords;
    const marker = L.marker([lat, lon], { icon: truckIcon })
      .addTo(map)
      .bindPopup(`
        <b>Truck Number:</b> ${truck.truckNumber || "N/A"}<br>
        <b>Colour:</b> ${truck.colour || "N/A"}<br>
        <b>Status:</b> ${truck.status || "idle"}<br>
      `);
    newTruckMarkers[truck._id] = marker;
    boundsGroup.push([lat, lon]);
  });

  setBranchMarkers(newBranchMarkers);
  setTruckMarkers(newTruckMarkers);

  // Smoothly zoom to show all filtered markers
  if (boundsGroup.length) {
    const bounds = L.latLngBounds(boundsGroup);
    map.flyToBounds(bounds, { padding: [60, 60], maxZoom: 15 });
  }
}, [branches, trucks, filterType, filterValue]);

  // -----------------------------
  // Branch routes popup
  // -----------------------------
 function showBranchRoutes(branch, routes) {
  const popupBox = document.getElementById("branch-routes-popup");
  const popupTitle = document.getElementById("branch-popup-title");
  const routesContainer = document.getElementById("branch-popup-routes");

  popupTitle.innerText = branch.branchName;
  routesContainer.innerHTML = "";

  if (!routes.length) {
    routesContainer.innerHTML = "<p>No routes available.</p>";
  } else {
    routes.forEach((route) => {
      const btn = document.createElement("button");
      btn.classList.add("route-btn");
      btn.textContent = `${route.start.name} → ${route.end.name}`;
      btn.onclick = () => {
        if (routeLayers.branchRoute) {
          mapRef.current.removeLayer(routeLayers.branchRoute);
          delete routeLayers.branchRoute;
        }

        const start = `${route.start.location.coordinates[0]},${route.start.location.coordinates[1]}`;
        const end = `${route.end.location.coordinates[0]},${route.end.location.coordinates[1]}`;

        fetch(`http://localhost:5000/api/route?start=${start}&end=${end}`)
          .then((r) => r.json())
          .then((data) => {
            const feat = data.features?.[0];
            if (!feat) return;

            // Draw the route
            routeLayers.branchRoute = drawORSFeature(feat, { color: "red", weight: 5 }).addTo(mapRef.current);

            // Smoothly zoom and fit route bounds
            const bounds = routeLayers.branchRoute.getBounds();
            mapRef.current.flyToBounds(bounds, { padding: [60, 60], maxZoom: 15 });
          })
          .catch(console.error);
      };
      routesContainer.appendChild(btn);
    });
  }

  popupBox.style.display = "block";
}


  // -----------------------------
  // Popup close button
  // -----------------------------
  const closePopup = () => {
    const popupBox = document.getElementById("branch-routes-popup");
    popupBox.style.display = "none";
    if (routeLayers.branchRoute) {
      mapRef.current.removeLayer(routeLayers.branchRoute);
      delete routeLayers.branchRoute;
    }
  };

  return (
    <>
      {/* Filter Dropdown */}
<div className="filter-container">
  <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
    <option value="none">Show All</option>
    <option value="branch">Filter by Branch</option>
    <option value="truck">Filter by Truck Plate</option>
  </select>

  {filterType === "branch" && (
    <select value={filterValue} onChange={(e) => setFilterValue(e.target.value)}>
      <option value="">Select Branch</option>
      {branches.map((b) => (
        <option key={b._id} value={b._id}>{b.branchName}</option>
      ))}
    </select>
  )}

  {filterType === "truck" && (
    <select value={filterValue} onChange={(e) => setFilterValue(e.target.value)}>
      <option value="">Select Truck</option>
      {trucks.map((t) => (
        <option key={t._id} value={t.plateNo}>{t.plateNo}</option>
      ))}
    </select>
  )}
</div>


      {/* Branch routes popup */}
      <div id="branch-routes-popup" className="branch-popup" style={{ display: "none" }}>
        <div className="branch-popup-header">
          <h3 id="branch-popup-title"></h3>
          <button id="branch-popup-close" onClick={closePopup}>✕</button>
        </div>
        <div id="branch-popup-routes"></div>
      </div>

      <div id="map" style={{ width: "100%", height: "100vh" }}></div>
    </>
  );
}
