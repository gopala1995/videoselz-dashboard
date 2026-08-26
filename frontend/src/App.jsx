import React, { useCallback, useEffect, useState } from "react";
import VideoTable from "./components/VideoTable.jsx";
import SimulateButton from "./components/SimulateButton.jsx";
import { fetchVideoAnalytics } from "./api.js";
import styles from "./App.module.css";

const PAGE_SIZE = 8;

export default function App() {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [flashId, setFlashId] = useState(null);

  const load = useCallback(async (targetPage) => {
    setLoading(true);
    setError(null);
    try {
      const { data, pagination: p } = await fetchVideoAnalytics({
        page: targetPage,
        pageSize: PAGE_SIZE,
      });
      setRows(data);
      setPagination(p);
    } catch (err) {
      setError(err.message || "Something went wrong loading analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(page);
  }, [page, load]);

  const handleSimulated = useCallback(
    (event) => {
      setFlashId(event.video_id);
      window.setTimeout(() => setFlashId(null), 900);
      load(page);
    },
    [load, page]
  );

  const videoIds = rows.map((r) => r.id);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.rec} aria-hidden="true" />
          <span className={styles.brandName}>Videoselz</span>
        </div>
        <div className={styles.headerText}>
          <p className={styles.eyebrow}>Analytics</p>
          <h1 className={styles.title}>Shoppable video performance</h1>
          <p className={styles.subtitle}>
            Views, clicks, and add-to-carts across every product video,
            updated as engagement events come in.
          </p>
        </div>
        <SimulateButton videoIds={videoIds} onSimulated={handleSimulated} />
      </header>

      <main className={styles.main}>
        {error && (
          <p className={styles.error} role="alert">
            Couldn't load analytics: {error}
          </p>
        )}

        <VideoTable rows={rows} loading={loading} flashId={flashId} />

        {pagination && pagination.totalPages > 1 && (
          <nav className={styles.pager} aria-label="Pagination">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              ← Prev
            </button>
            <span className={styles.pagerLabel}>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              onClick={() =>
                setPage((p) => Math.min(pagination.totalPages, p + 1))
              }
              disabled={page >= pagination.totalPages}
            >
              Next →
            </button>
          </nav>
        )}
      </main>
    </div>
  );
}
