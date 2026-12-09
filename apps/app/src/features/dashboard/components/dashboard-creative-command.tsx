import { useNavigate } from "react-router";

import {
  DashboardCreationStations,
  type CreativeMode,
} from "./dashboard-creation-stations";

import { APP_ROUTES_KEY } from "@/app/router/routes";

export function DashboardCreativeCommand({
  mood,
}: {
  mood?: "idle" | "working";
}) {
  const navigate = useNavigate();

  function startCreating(selectedMode: CreativeMode) {
    const path =
      selectedMode === "video"
        ? APP_ROUTES_KEY.generation.video.path
        : selectedMode === "studio"
          ? APP_ROUTES_KEY.studio.path
          : APP_ROUTES_KEY.generation.image.path;
    void navigate(path, { viewTransition: true });
  }

  return <DashboardCreationStations onEnter={startCreating} mood={mood} />;
}
