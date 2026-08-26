// api.js - thin wrapper around fetch for the two backend endpoints.

export async function fetchVideoAnalytics({ page = 1, pageSize = 8 } = {}) {
  const res = await fetch(
    `/api/analytics/videos?page=${page}&pageSize=${pageSize}`
  );
  if (!res.ok) {
    throw new Error(`Failed to load analytics (${res.status})`);
  }
  return res.json();
}

const EVENT_TYPES = ["view", "click", "add_to_cart"];

// Fires a plausible-looking random event for a random known video, to
// simulate live storefront traffic hitting the webhook endpoint.
export async function simulateTraffic(videoIds) {
  if (!videoIds.length) {
    throw new Error("No videos available to simulate traffic for");
  }

  const videoId = videoIds[Math.floor(Math.random() * videoIds.length)];
  // Weight toward views, since that's the top of the funnel.
  const roll = Math.random();
  const eventType =
    roll < 0.6 ? "view" : roll < 0.9 ? "click" : "add_to_cart";

  const res = await fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoId, eventType }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Failed to simulate traffic (${res.status})`);
  }

  return res.json();
}

export { EVENT_TYPES };
