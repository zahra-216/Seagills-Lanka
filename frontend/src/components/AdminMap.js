// src/pages/AdminMap.jsx
import React, { useEffect, useRef } from "react";
import L from "leaflet";
import io from "socket.io-client";
import "leaflet/dist/leaflet.css";
import "./AdminMap.css"; // optional - same as backend style

export default function AdminMap() {
  const mapRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    // -----------------------------
    // Initialize map
    // -----------------------------
    const map = L.map("map").setView([6.9271, 79.8612], 9);
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const socket = io("http://localhost:5000");
    socketRef.current = socket;

    const branchMarkers = {};
    const truckMarkers = {};
    const routeLayers = {};

    // -----------------------------
    // Custom icons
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
    // Function to draw route from OpenRouteService feature
    // -----------------------------
    const drawORSFeature = (feature, style) => {
      const coords = feature.geometry.coordinates.map((c) => [c[1], c[0]]);
      return L.polyline(coords, style);
    };

    // -----------------------------
    // Fetch branches
    // -----------------------------
    fetch("http://localhost:5000/api/branches")
      .then((res) => res.json())
      .then((branches) => {
        branches.forEach((branch) => {
          const [lon, lat] = branch.location.coordinates;
          const marker = L.marker([lat, lon], {
            icon: branchIcon,
            title: branch.branchName,
          }).addTo(map);

          branchMarkers[branch._id] = marker;

          marker.on("click", () => {
            fetch(`http://localhost:5000/api/routes?branchID=${branch._id}`)
              .then((r) => r.json())
              .then((routes) => showBranchRoutes(branch, routes))
              .catch(console.error);
          });
        });
      })
      .catch(console.error);

    // -----------------------------
    // Fetch trucks
    // -----------------------------
    fetch("http://localhost:5000/api/trucks")
      .then((r) => r.json())
      .then((trucks) => {
        trucks.forEach((truck) => {
          let coords = truck.currentLocation?.coordinates;
          if (!coords || coords.length !== 2) {
            const branch = truck.branchID?.location?.coordinates;
            coords = branch || [79.8612, 6.9271]; // fallback
          }
          const [lon, lat] = coords;
          const marker = L.marker([lat, lon], { icon: truckIcon })
            .addTo(map)
            .bindPopup(`
              <b>Truck Number:</b> ${truck.truckNumber || "N/A"}<br>
              <b>Colour:</b> ${truck.colour || "N/A"}<br>
              <b>Status:</b> ${truck.status || "idle"}<br>
            `);
          truckMarkers[truck._id] = marker;
        });
      })
      .catch(console.error);

    // -----------------------------
    // Socket truck updates
    // -----------------------------
    socket.on("update-truck-location", ({ truckID, lat, lon, status, truckNumber, colour }) => {
      if (truckMarkers[truckID]) {
        truckMarkers[truckID].setLatLng([lat, lon]);
      } else {
        const marker = L.marker([lat, lon], { icon: truckIcon })
          .addTo(map)
          .bindPopup(`
            <b>Truck Number:</b> ${truckNumber}<br>
            <b>Colour:</b> ${colour}<br>
            <b>Status:</b> ${status}<br>
          `);
        truckMarkers[truckID] = marker;
      }
    });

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
              map.removeLayer(routeLayers.branchRoute);
              delete routeLayers.branchRoute;
            }

            const start = `${route.start.location.coordinates[0]},${route.start.location.coordinates[1]}`;
            const end = `${route.end.location.coordinates[0]},${route.end.location.coordinates[1]}`;

            fetch(`http://localhost:5000/api/route?start=${start}&end=${end}`)
              .then((r) => r.json())
              .then((data) => {
                const feat = data.features?.[0];
                if (!feat) return;
                routeLayers.branchRoute = drawORSFeature(feat, { color: "red", weight: 5 }).addTo(map);
                map.fitBounds(routeLayers.branchRoute.getBounds());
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
    document.getElementById("branch-popup-close").addEventListener("click", () => {
      const popupBox = document.getElementById("branch-routes-popup");
      popupBox.style.display = "none";
      if (routeLayers.branchRoute) {
        map.removeLayer(routeLayers.branchRoute);
        delete routeLayers.branchRoute;
      }
    });

    return () => {
      map.remove();
      socket.disconnect();
    };
  }, []);

  // -----------------------------
  // JSX (popup + map)
  // -----------------------------
 return (
  <div className="map-page">
    <div id="branch-routes-popup" className="branch-popup" style={{ display: "none" }}>
      <div className="branch-popup-header">
        <h3 id="branch-popup-title"></h3>
        <button id="branch-popup-close">✕</button>
      </div>
      <div id="branch-popup-routes"></div>
    </div>

    <div id="map"></div>
  </div>
);

}
