import React from "react";
import styles from "./VideoTable.module.css";

function formatConversionRate(conversions, views) {
  if (!views) return 0;
  return (conversions / views) * 100;
}

export default function VideoTable({ rows, loading, flashId }) {
  if (loading && rows.length === 0) {
    return <p className={styles.status}>Loading analytics…</p>;
  }

  if (!loading && rows.length === 0) {
    return (
      <p className={styles.status}>
        No videos yet. Add a product video to start tracking engagement.
      </p>
    );
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Video</th>
            <th scope="col">Product</th>
            <th scope="col" className={styles.num}>
              Views
            </th>
            <th scope="col" className={styles.num}>
              Clicks
            </th>
            <th scope="col" className={styles.num}>
              Conversions
            </th>
            <th scope="col">Conversion rate</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const rate = formatConversionRate(row.conversions, row.views);
            const isFlashing = flashId === row.id;
            return (
              <tr
                key={row.id}
                className={isFlashing ? styles.flash : undefined}
              >
                <td>
                  <span className={styles.videoTitle}>{row.title}</span>
                </td>
                <td>
                  <span className={styles.productName}>
                    {row.productName}
                  </span>
                  <span className={styles.productPrice}>
                    ${row.productPrice.toFixed(2)}
                  </span>
                </td>
                <td className={styles.num}>
                  <span className={styles.metric}>{row.views}</span>
                </td>
                <td className={styles.num}>
                  <span className={styles.metric}>{row.clicks}</span>
                </td>
                <td className={styles.num}>
                  <span className={styles.metric}>{row.conversions}</span>
                </td>
                <td>
                  <div
                    className={styles.scrubber}
                    role="img"
                    aria-label={`Conversion rate ${rate.toFixed(1)} percent`}
                  >
                    <div
                      className={styles.scrubberFill}
                      style={{ width: `${Math.min(rate, 100)}%` }}
                    />
                    <span className={styles.scrubberValue}>
                      {rate.toFixed(1)}%
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
