import { SettingsIcon } from "@animateicons/react/lucide";
import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { PageHeader } from "@perpix/ui/components/page-header";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { useAppTranslate } from "@/hooks";
import { useSettings } from "../hooks/use-settings";
import { SectionCard } from "./section-card";

export function SettingsPage() {
  const { t } = useAppTranslate();
  const settings = useSettings();
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader
        icon={<SettingsIcon />}
        title={t("serviceSettings.title")}
        description={t("serviceSettings.description")}
      />
      {settings.isPending && (
        <output
          aria-label={t("serviceSettings.loading")}
          className="grid gap-4 lg:grid-cols-2"
        >
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </output>
      )}
      {settings.isError && (
        <Alert variant="destructive" role="alert">
          <AlertDescription className="flex items-center justify-between gap-4">
            {t("serviceSettings.loadError")}
            <Button variant="tinted" onClick={() => void settings.refetch()}>
              {t("serviceSettings.retry")}
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {settings.data?.map((section) => (
          <SectionCard key={section.name} section={section} />
        ))}
      </div>
    </div>
  );
}
