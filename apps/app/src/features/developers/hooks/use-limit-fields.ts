import { useState } from "react";

import { isDailyAboveMonthly } from "../model/limits";
import { inputToLimit, limitToInput } from "../model/money";
import { useMoney } from "./use-money";

type Limit = number | null | undefined;

/** The daily and monthly token limit inputs. An untouched field keeps its exact stored value. */
export function useLimitFields(
  initial: { daily?: Limit; monthly?: Limit } = {},
) {
  const { unit, isPending } = useMoney();
  const [dailyText, setDaily] = useState<string | null>(null);
  const [monthlyText, setMonthly] = useState<string | null>(null);

  const read = (text: string | null, stored: Limit) =>
    text === null ? (stored ?? undefined) : inputToLimit(text);
  const daily = read(dailyText, initial.daily);
  const monthly = read(monthlyText, initial.monthly);
  const conflict = isDailyAboveMonthly(daily, monthly);

  return {
    daily,
    monthly,
    unit,
    isPending,
    dailyText: dailyText ?? limitToInput(initial.daily),
    monthlyText: monthlyText ?? limitToInput(initial.monthly),
    setDaily,
    setMonthly,
    conflict,
    isValid: daily !== null && monthly !== null && !conflict,
  };
}

export type LimitFieldsState = ReturnType<typeof useLimitFields>;
