import { useState, type FC } from "react";
import { shouldShowSplash } from "../hooks/use-app-ready";
import { useBootSplash, type ReadySource } from "../hooks/use-boot-splash";
import { BootSplashHud } from "./boot-splash-hud";
import { PixiBootLoader } from "./pixi-boot-loader";
import styles from "./boot-office.module.css";

export function BootSplash({ router }: { router: ReadySource }) {
  const [show, setShow] = useState(shouldShowSplash);
  return show ? (
    <BootSplashOverlay router={router} onVisibilityChange={setShow} />
  ) : null;
}

interface BootSplashOverlayProps {
  router: ReadySource;
  onVisibilityChange: (visible: boolean) => void;
}

const BootSplashOverlay: FC<BootSplashOverlayProps> = ({
  router,
  onVisibilityChange,
}) => {
  const { t, dialog, leaving, bypass, reduceMotion, handleSkip, handleCancel } =
    useBootSplash({ router, onVisibilityChange });

  return (
    <dialog
      ref={dialog}
      data-boot-splash
      data-leaving={leaving}
      data-skip={bypass}
      className={styles.overlay}
      aria-label={t("features.bootSplash.loading")}
      onCancel={handleCancel}
    >
      <PixiBootLoader disabled={Boolean(reduceMotion)} />
      <BootSplashHud onSkip={handleSkip} skipped={bypass} />
    </dialog>
  );
};
