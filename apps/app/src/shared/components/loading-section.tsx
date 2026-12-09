import type { FC } from "react";
import { LoaderCircleIcon } from "@animateicons/react/lucide";

const LoadingSection: FC = () => (
  <LoaderCircleIcon className="h-7 w-7 animate-spin" />
);

export default LoadingSection;
