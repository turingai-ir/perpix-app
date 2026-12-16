import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";

import { useAnimationVisibility } from "@/shared/hooks/use-animation-visibility";
import { useNeuralCanvasSize } from "../hooks/use-neural-canvas-size";
import { useNeuralAnimation } from "../hooks/use-neural-animation";
import styles from "./studio-scene.module.css";

export function NeuralNetworkBackground() {
  const { containerRef, width, height } = useNeuralCanvasSize();
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const active = useAnimationVisibility(containerRef);

  useNeuralAnimation(canvasHostRef, width, height, active, reducedMotion);

  return (
    <div
      ref={containerRef}
      className={styles.networkBackground}
      aria-hidden="true"
      data-neural-network
      data-paused={!active || !!reducedMotion}
    >
      <motion.div
        ref={canvasHostRef}
        className={styles.networkCamera}
        animate={
          reducedMotion
            ? undefined
            : {
                x: ["-1.2%", "1.2%", "-1.2%"],
                y: ["0%", "-1%", "0%"],
                scale: [1.03, 1.08, 1.03],
              }
        }
        transition={{ duration: 18, ease: "easeInOut", repeat: Infinity }}
      />
    </div>
  );
}
