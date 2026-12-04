import { useEffect, useState } from "react";
import { useAnimate, useReducedMotion } from "motion/react";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { EASE } from "@/shared/lib/motion";
import styles from "./auth-celebration.module.css";

export default function AuthCelebration() {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  // With less motion asked for, the last message is shown at once.
  const [phase, setPhase] = useState(() => (reduceMotion ? 2 : 0));
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const messages = [
    t("pages.auth.login.visual.loadingStart"),
    t("pages.auth.login.visual.loadingMiddle"),
    t("pages.auth.login.visual.loadingReady"),
  ];

  useEffect(() => {
    if (reduceMotion) return;
    void animate([
      [
        "[data-celebration-panel]",
        { opacity: [0, 1], y: [28, 0], scale: [0.96, 1] },
        { duration: 0.55, ease: EASE.power3Out },
      ],
      [
        "[data-celebration-logo]",
        { opacity: [0, 1], y: [-48, 0], rotate: [-14, 5], scale: [0.8, 1] },
        { duration: 0.7, ease: "backOut", at: 0.16 },
      ],
      [
        "[data-celebration-orbit]",
        { opacity: [0, 1], scale: [0.72, 1], rotate: [-30, 0] },
        { duration: 0.9, ease: EASE.power2Out, at: 0.2 },
      ],
    ]);
    const timers = [
      setTimeout(() => setPhase(1), 1650),
      setTimeout(() => setPhase(2), 3400),
    ];
    return () => timers.forEach(clearTimeout);
  }, [animate, reduceMotion]);

  return (
    <div
      ref={scope}
      className={styles.celebration}
      data-auth-celebration
      role="status"
      aria-live="polite"
    >
      <div className={styles.celebrationPanel} data-celebration-panel>
        <span className={styles.celebrationEyebrow}>
          {t("pages.auth.login.visual.loadingEyebrow")}
        </span>
        <div
          className={styles.celebrationOrbit}
          data-celebration-orbit
          aria-hidden="true"
        >
          <span className={styles.celebrationLogo} data-celebration-logo />
          <span className={styles.celebrationSpark}>✦</span>
        </div>
        <p className={styles.celebrationMessage} key={phase}>
          {messages[phase]}
        </p>
        <div className={styles.celebrationProgress} aria-hidden="true">
          <span />
        </div>
        <span className={styles.celebrationSignature} aria-hidden="true">
          PERPIX / STUDIO
        </span>
      </div>
    </div>
  );
}
