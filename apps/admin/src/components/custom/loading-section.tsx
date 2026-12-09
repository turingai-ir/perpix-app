import type { FC } from "react";
import { LoaderCircleIcon } from "@animateicons/react/lucide";

export const LoadingSection: FC = () => (
  <div className="flex h-full min-h-[200px] w-full items-center justify-center p-6">
    <LoaderCircleIcon className="size-7 animate-spin text-primary" />
  </div>
);

export default LoadingSection;
