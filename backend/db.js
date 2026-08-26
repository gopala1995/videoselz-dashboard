
const path = require("path");
const Database = require("better-sqlite3");

const DB_PATH = path.join(__dirname, "videoselz.db");
const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL,
      price       REAL NOT NULL,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS videos (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id  INTEGER NOT NULL,
      video_url   TEXT NOT NULL,
      title       TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS engagement_events (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      video_id    INTEGER NOT NULL,
      event_type  TEXT NOT NULL CHECK (event_type IN ('view', 'click', 'add_to_cart')),
      timestamp   TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_events_video_id ON engagement_events(video_id);
    CREATE INDEX IF NOT EXISTS idx_events_type ON engagement_events(event_type);
    CREATE INDEX IF NOT EXISTS idx_videos_product_id ON videos(product_id);
  `);
}

function seedIfEmpty() {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM products").get();
  if (count > 0) return;

  const insertProduct = db.prepare(
    "INSERT INTO products (name, price) VALUES (?, ?)"
  );
  const insertVideo = db.prepare(
    "INSERT INTO videos (product_id, video_url, title) VALUES (?, ?, ?)"
  );
  const insertEvent = db.prepare(
    "INSERT INTO engagement_events (video_id, event_type, timestamp) VALUES (?, ?, ?)"
  );

  const products = [
    { name: "Aria Linen Blazer", price: 128.0 },
    { name: "Nomad Trail Sneaker", price: 96.5 },
    { name: "Halo Ceramic Mug Set", price: 34.99 },
    { name: "Drift Wireless Earbuds", price: 79.0 },
    { name: "Terra Canvas Tote", price: 42.0 },
  ];

  const videoTitles = [
    "5 ways to style it",
    "Unboxing & first look",
    "Why customers love it",
    "Behind the design",
  ];

  const seedTx = db.transaction(() => {
    for (const p of products) {
      const { lastInsertRowid: productId } = insertProduct.run(p.name, p.price);

      // Each product gets 1-2 videos.
      const videoCount = 1 + Math.round(Math.random());
      for (let v = 0; v < videoCount; v++) {
        const title = videoTitles[Math.floor(Math.random() * videoTitles.length)];
        const { lastInsertRowid: videoId } = insertVideo.run(
          productId,
          `https://cdn.videoselz.com/demo/${productId}-${v}.mp4`,
          `${p.name} - ${title}`
        );

        // Simulate a plausible funnel: views > clicks > add_to_cart,
        // spread across the last 14 days.
        const views = 40 + Math.floor(Math.random() * 400);
        const clicks = Math.floor(views * (0.15 + Math.random() * 0.25));
        const conversions = Math.floor(clicks * (0.1 + Math.random() * 0.35));

        const events = [
          ...Array(views).fill("view"),
          ...Array(clicks).fill("click"),
          ...Array(conversions).fill("add_to_cart"),
        ];

        for (const eventType of events) {
          const daysAgo = Math.floor(Math.random() * 14);
          const timestamp = new Date(
            Date.now() - daysAgo * 24 * 60 * 60 * 1000
          ).toISOString();
          insertEvent.run(videoId, eventType, timestamp);
        }
      }
    }
  });

  seedTx();
  console.log("Seeded demo products, videos, and engagement events.");
}

migrate();

// Allow `npm run seed` to (re)seed without starting the server.
if (require.main === module) {
  seedIfEmpty();
  console.log(`Database ready at ${DB_PATH}`);
  process.exit(0);
}

seedIfEmpty();

module.exports = db;
