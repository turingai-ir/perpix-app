import type { FC } from "react";
import styles from "./boot-office.module.css";

/**
 * Zero-dependency CSS + SVG orbital loader for the boot splash.
 * Avoids initializing PixiJS / WebGL on the critical startup path.
 */
export const BootLoader: FC<{ disabled?: boolean }> = ({
  disabled = false,
}) => {
  if (disabled) return null;

  return (
    <div className={styles.bootLoader} aria-hidden="true">
      <div className={styles.bootAurora} />
      <svg
        className={styles.bootRings}
        viewBox="0 0 128 128"
        width="128"
        height="128"
        fill="none"
      >
        <circle
          className={styles.bootRingOuter}
          cx="64"
          cy="64"
          r="56"
          stroke="#a78bfa"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="237 115"
        />
        <circle
          className={styles.bootRingInner}
          cx="64"
          cy="64"
          r="40"
          stroke="#22d3ee"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="125 126"
        />
        <circle cx="64" cy="64" r="7" fill="#f8fafc" fillOpacity="0.95" />
      </svg>
    </div>
  );
};
