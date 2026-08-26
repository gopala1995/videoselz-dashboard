// server.js
const express = require("express");
const cors = require("cors");

require("./db"); // ensures schema + seed data exist before routes touch it

const eventsRouter = require("./routes/events");
const analyticsRouter = require("./routes/analytics");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/events", eventsRouter);
app.use("/api/analytics", analyticsRouter);

app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Videoselz API listening on http://localhost:${PORT}`);
});
