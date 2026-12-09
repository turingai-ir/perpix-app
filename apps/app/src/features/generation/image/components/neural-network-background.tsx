import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";

import { useAnimationVisibility } from "@/shared/hooks/use-animation-visibility";
import { useNeuralCanvasSize } from "../hooks/use-neural-canvas-size";
import { useNeuralAnimation } from "../hooks/use-neural-animation";
import styles from "./studio-scene.module.css";

export function NeuralNetworkBackground() {
  const { containerRef, width, height } = useNeuralCanvasSize();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();
  const active = useAnimationVisibility(containerRef);

  useNeuralAnimation(canvasRef, width, height, active, reducedMotion);

  return (
    <div
      ref={containerRef}
      className={styles.networkBackground}
      aria-hidden="true"
      data-neural-network
      data-paused={!active || !!reducedMotion}
    >
      <motion.div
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
      >
        {width > 0 && height > 0 ? (
          <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="pointer-events-none block size-full"
          />
        ) : null}
      </motion.div>
      <span className={styles.networkVignette} />
    </div>
  );
}
