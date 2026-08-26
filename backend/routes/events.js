// routes/events.js
// POST /api/events - ingests a single engagement event, simulating what a
// storefront webhook would send whenever a shopper views/clicks/converts
// on a shoppable video.

const express = require("express");
const db = require("../db");

const router = express.Router();

const VALID_EVENT_TYPES = new Set(["view", "click", "add_to_cart"]);

router.post("/", (req, res) => {
  const { videoId, eventType, timestamp } = req.body ?? {};

  if (videoId === undefined || videoId === null) {
    return res.status(400).json({ error: "videoId is required" });
  }
  if (!VALID_EVENT_TYPES.has(eventType)) {
    return res.status(400).json({
      error: `eventType must be one of: ${[...VALID_EVENT_TYPES].join(", ")}`,
    });
  }

  const video = db
    .prepare("SELECT id FROM videos WHERE id = ?")
    .get(videoId);
  if (!video) {
    return res.status(404).json({ error: `No video found with id ${videoId}` });
  }

  const ts = timestamp ? new Date(timestamp).toISOString() : new Date().toISOString();

  const result = db
    .prepare(
      "INSERT INTO engagement_events (video_id, event_type, timestamp) VALUES (?, ?, ?)"
    )
    .run(videoId, eventType, ts);

  const created = db
    .prepare("SELECT * FROM engagement_events WHERE id = ?")
    .get(result.lastInsertRowid);

  res.status(201).json(created);
});

module.exports = router;
