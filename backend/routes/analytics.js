// routes/analytics.js
// GET /api/analytics/videos - returns videos joined with their product,
// aggregated view/click/add_to_cart counts, with basic offset pagination.

const express = require("express");
const db = require("../db");

const router = express.Router();

router.get("/videos", (req, res) => {
  let page = parseInt(req.query.page, 10);
  let pageSize = parseInt(req.query.pageSize, 10);

  if (!Number.isFinite(page) || page < 1) page = 1;
  if (!Number.isFinite(pageSize) || pageSize < 1) pageSize = 10;
  pageSize = Math.min(pageSize, 100); // guard against huge page sizes

  const offset = (page - 1) * pageSize;

  const { total } = db
    .prepare("SELECT COUNT(*) AS total FROM videos")
    .get();

  const rows = db
    .prepare(
      `
      SELECT
        v.id                AS id,
        v.title             AS title,
        v.video_url         AS videoUrl,
        p.id                AS productId,
        p.name              AS productName,
        p.price             AS productPrice,
        COALESCE(SUM(CASE WHEN e.event_type = 'view' THEN 1 ELSE 0 END), 0)        AS views,
        COALESCE(SUM(CASE WHEN e.event_type = 'click' THEN 1 ELSE 0 END), 0)       AS clicks,
        COALESCE(SUM(CASE WHEN e.event_type = 'add_to_cart' THEN 1 ELSE 0 END), 0) AS conversions
      FROM videos v
      JOIN products p ON p.id = v.product_id
      LEFT JOIN engagement_events e ON e.video_id = v.id
      GROUP BY v.id
      ORDER BY v.id ASC
      LIMIT ? OFFSET ?
      `
    )
    .all(pageSize, offset);

  res.json({
    data: rows,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  });
});

module.exports = router;
