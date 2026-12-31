import { useEffect, type FC } from "react";
import { stagger, useAnimate, useReducedMotion } from "motion/react";

import { AuthField } from "./auth-field";

import { OtpField as OtpInput } from "@perpix/ui/components/otp-field";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const OTP_LENGTH = 6;

export const OtpField: FC = () => {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  useEffect(() => {
    if (reduceMotion) return;
    void animate(
      "[data-slot=otp-field-slot]",
      { y: [18, 0], rotate: [-8, 0], scale: [0.72, 1], opacity: [0, 1] },
      { duration: 0.55, delay: stagger(0.075), ease: "backOut" },
    );
  }, [animate, reduceMotion]);

  return (
    <div ref={scope}>
      <AuthField name="otp_code" label={t("features.auth.complete.otpLabel")}>
        {(field) => (
          <OtpInput
            length={OTP_LENGTH}
            name={field.name}
            value={field.value ?? ""}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            slotLabel={(position) =>
              t("features.auth.complete.otpSlot", {
                position: position.toLocaleString("fa-IR"),
                total: OTP_LENGTH.toLocaleString("fa-IR"),
              })
            }
          />
        )}
      </AuthField>
    </div>
  );
};
