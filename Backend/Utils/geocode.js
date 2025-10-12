const axios = require("axios");

/**
 * Takes an address string and returns [longitude, latitude] coordinates.
 * Uses OpenStreetMap Nominatim API.
 */
async function getCoords(address) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;
  const res = await axios.get(url);
  if (res.data && res.data.length) {
    const { lon, lat } = res.data[0];
    return [parseFloat(lon), parseFloat(lat)]; // [longitude, latitude]
  }
  return null;
}

module.exports = { getCoords };
