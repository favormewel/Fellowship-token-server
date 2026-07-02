// server.js
// Words Of Wisdom — Live Fellowship token server
//
// This server's ONLY job is to safely generate short-lived LiveKit
// access tokens for people joining a call. Your real API secret lives
// ONLY here (as environment variables on Render), never in the
// Blogger page, never in the browser, never in chat.

const express = require('express');
const cors = require('cors');
const { AccessToken } = require('livekit-server-sdk');

const app = express();
app.use(cors()); // allows your Blogger page (a different domain) to call this server
app.use(express.json());

// ---- Config (set these as Environment Variables on Render — never hardcode) ----
const LIVEKIT_URL = process.env.LIVEKIT_URL;         // e.g. wss://glorious-fellowship-2n3zec2f.livekit.cloud
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY; // your rotated API key
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET; // your rotated API secret

if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
  console.warn('WARNING: LiveKit environment variables are not fully set. Set LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET in Render.');
}

const ROOM_NAME = 'live-fellowship'; // the single recurring fellowship room

// Health check — useful to confirm the server is alive
app.get('/', (req, res) => {
  res.send('Words Of Wisdom Live Fellowship token server is running.');
});

// POST /token  { name: "Favor Mewel" }
// Returns a short-lived token + the LiveKit URL the frontend needs to connect.
app.post('/token', async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ error: 'A display name is required to join.' });
    }

    // Basic cleanup — keep names short and safe
    const safeName = name.trim().slice(0, 40);
    const identity = `${safeName}-${Math.random().toString(36).slice(2, 8)}`;

    const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity,
      name: safeName,
      ttl: '2h', // token expires after 2 hours — plenty for one fellowship session
    });

    at.addGrant({
      room: ROOM_NAME,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
    });

    const token = await at.toJwt();

    res.json({
      token,
      url: LIVEKIT_URL,
      room: ROOM_NAME,
    });
  } catch (err) {
    console.error('Token generation failed:', err);
    res.status(500).json({ error: 'Could not generate access token.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Fellowship token server listening on port ${PORT}`);
});
