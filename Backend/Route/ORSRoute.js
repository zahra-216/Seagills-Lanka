// Backend/Route/ORSRoute.js
const express = require('express');
const router = express.Router();
const fetch = require('node-fetch'); // make sure node-fetch is installed

const ORS_API_KEY = 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjhjNTEyM2RhZDA0YjQ1YTRiMTBkNTIyYjZjOTI4MGM4IiwiaCI6Im11cm11cjY0In0='; // replace with your ORS API key

router.get('/', async (req, res) => {
  try {
    const { start, end } = req.query;

    if (!start || !end) {
      return res.status(400).json({ error: 'Missing coordinates' });
    }

    // Split string into numbers
    const [startLon, startLat] = start.split(',').map(Number);
    const [endLon, endLat] = end.split(',').map(Number);

    if ([startLon, startLat, endLon, endLat].some(isNaN)) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }

    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${ORS_API_KEY}&start=${startLon},${startLat}&end=${endLon},${endLat}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data.features || data.features.length === 0) {
      return res.status(400).json({ error: 'No coordinates in route data' });
    }

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
