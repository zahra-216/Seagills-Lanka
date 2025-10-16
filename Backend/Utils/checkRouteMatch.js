// Backend/Utils/checkRouteMatch.js
const geocodeAddress = require("./geocode");

// Haversine formula to calculate distance in km
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Check if a delivery address falls within a route's coverage
 * @param {String} deliveryAddress - Customer's delivery address
 * @param {Object} route - Route object with start and end locations
 * @param {Number} radiusKm - Maximum distance from route endpoint (default 5km)
 * @returns {Boolean} - True if address is within route coverage
 */
async function checkRouteMatch(deliveryAddress, route, radiusKm = 5) {
  try {
    // Geocode the delivery address
    let coords = await geocodeAddress(deliveryAddress);

    // If full address fails, try extracting city
    if (!coords) {
      const parts = deliveryAddress.split(",");
      const city = parts[parts.length - 1].trim();
      coords = await geocodeAddress(city);
    }

    if (!coords) {
      console.warn(`Could not geocode address: ${deliveryAddress}`);
      return false;
    }

    const { latitude: deliveryLat, longitude: deliveryLon } = coords;

    // Get route end point coordinates [lon, lat]
    const routeEndCoords = route.end.location.coordinates;
    const routeEndLat = routeEndCoords[1];
    const routeEndLon = routeEndCoords[0];

    // Calculate distance from delivery address to route end point
    const distance = getDistanceFromLatLonInKm(
      deliveryLat,
      deliveryLon,
      routeEndLat,
      routeEndLon
    );

    console.log(
      `Address: ${deliveryAddress} | Route End: ${
        route.end.name
      } | Distance: ${distance.toFixed(2)}km`
    );

    // Return true if within radius
    return distance <= radiusKm;
  } catch (error) {
    console.error("Error in checkRouteMatch:", error.message);
    return false;
  }
}

module.exports = checkRouteMatch;
