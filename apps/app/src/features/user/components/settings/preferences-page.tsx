import type { FC } from "react";

import { AppearanceSettings } from "./appearance-settings";

export const PreferencesPage: FC = () => {
  return (
    <div className="max-w-xl">
      <AppearanceSettings />
    </div>
  );
};

export default PreferencesPage;
