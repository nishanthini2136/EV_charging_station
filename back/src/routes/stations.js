import { Router } from 'express';
import axios from 'axios';

const router = Router();

let cache = { data: null, ts: 0 };
const TTL_MS = 5 * 60 * 1000;

router.get('/', async (_req, res) => {
  try {
    const now = Date.now();
    if (cache.data && now - cache.ts < TTL_MS) {
      return res.json({ cached: true, count: cache.data.length, data: cache.data });
    }

    const apiKey = process.env.OCM_API_KEY; // optional but recommended
    const params = {
      output: 'json',
      countrycode: 'IN',
      maxresults: Number(process.env.OCM_MAX_RESULTS) || 3000,
      compact: true,
      verbose: false
    };

    const headers = {
      Accept: 'application/json',
      'User-Agent': 'ev-app/1.0 (localhost)',
      ...(apiKey ? { 'X-API-Key': apiKey } : {})
    };

    const { data } = await axios.get('https://api.openchargemap.io/v3/poi/', {
      params,
      headers,
      timeout: 20000
    });

    const normalized = (data || [])
      .map((item) => ({
        id: item.ID,
        title: item.AddressInfo?.Title,
        address: item.AddressInfo?.AddressLine1,
        town: item.AddressInfo?.Town,
        state: item.AddressInfo?.StateOrProvince,
        lat: item.AddressInfo?.Latitude,
        lon: item.AddressInfo?.Longitude,
        operators: item.OperatorInfo?.Title || 'Unknown',
        connections: (item.Connections || []).map((c) => ({
          powerKW: c.PowerKW,
          type: c.ConnectionType?.Title
        }))
      }))
      .filter((p) => typeof p.lat === 'number' && typeof p.lon === 'number');

    cache = { data: normalized, ts: now };
    res.json({ cached: false, count: normalized.length, data: normalized });
  } catch (err) {
    const status = err.response?.status;
    const msg = err.response?.data || err.message;
    console.error('Stations fetch error:', status || '', msg);
    res.status(500).json({ message: 'Failed to fetch stations', detail: status || 'request_error' });
  }
});

export default router;