import { useEffect, type FC } from "react";
import { stagger, useAnimate, useReducedMotion } from "motion/react";

import { AuthField } from "./auth-field";

import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/shared/ui/input-otp";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const OTP_SLOTS = [0, 1, 2, 3, 4, 5] as const;

export const OtpField: FC = () => {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  useEffect(() => {
    if (reduceMotion) return;
    void animate(
      "[data-otp-slot]",
      { y: [18, 0], rotate: [-8, 0], scale: [0.72, 1], opacity: [0, 1] },
      { duration: 0.55, delay: stagger(0.075), ease: "backOut" },
    );
  }, [animate, reduceMotion]);

  return (
    <div ref={scope}>
      <AuthField name="otp_code" label={t("features.auth.complete.otpLabel")}>
        {(field) => (
          <InputOTP
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            containerClassName="w-full"
            {...field}
          >
            <InputOTPGroup dir="ltr" className="w-full">
              {OTP_SLOTS.map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  data-otp-slot
                  className="h-12 w-auto flex-1 border-foreground/25 bg-card text-title-3 font-semibold"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        )}
      </AuthField>
    </div>
  );
};
