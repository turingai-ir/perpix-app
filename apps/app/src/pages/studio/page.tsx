import { useEffect } from "react";
import { StudioHome } from "@/features/studio";

const STUDIO_VISITED_KEY = "perpix:studio-visited";

export default function StudioPage() {
  useEffect(() => {
    try {
      window.localStorage.setItem(STUDIO_VISITED_KEY, "1");
    } catch {
      // Ignore storage errors in restricted WebViews.
    }
  }, []);

  return <StudioHome />;
}
