import React, { useState } from "react";
import { simulateTraffic } from "../api.js";
import styles from "./SimulateButton.module.css";

export default function SimulateButton({ videoIds, onSimulated }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const handleClick = async () => {
    setBusy(true);
    setError(null);
    try {
      const event = await simulateTraffic(videoIds);
      onSimulated(event);
    } catch (err) {
      setError(err.message || "Simulation failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={styles.button}
        onClick={handleClick}
        disabled={busy || videoIds.length === 0}
      >
        <span className={styles.dot} aria-hidden="true" />
        {busy ? "Sending…" : "Simulate traffic"}
      </button>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
