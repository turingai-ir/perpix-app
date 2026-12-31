import { useDeferredValue, useState } from "react";
import { WorkflowIcon } from "@animateicons/react/lucide";
import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { PageHeader } from "@perpix/ui/components/page-header";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { ConfirmDialog } from "@/components/custom/confirm-dialog";
import { SelectField } from "@perpix/ui/components/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@perpix/ui/components/tabs";
import { useAppTranslate } from "@/hooks";
import { useJobActions, useJobCounts, useJobs } from "../hooks/use-jobs";
import {
  JOB_STATES,
  kindsOf,
  totalsByState,
  type JobState,
} from "../model/jobs";
import type { BackgroundJob } from "../services/jobs-api";
import { JobCard } from "./job-card";
import { ScheduleList } from "./schedule-list";

export function JobsPage() {
  const { t } = useAppTranslate();
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader
        icon={<WorkflowIcon />}
        title={t("backgroundJobs.title")}
        description={t("backgroundJobs.description")}
      />
      <Tabs defaultValue="queue" className="gap-4">
        <TabsList variant="segmented">
          <TabsTrigger value="queue">
            {t("backgroundJobs.queueTab")}
          </TabsTrigger>
          <TabsTrigger value="schedules">
            {t("backgroundJobs.schedules.tab")}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="queue">
          <JobQueue />
        </TabsContent>
        <TabsContent value="schedules">
          <ScheduleList />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function JobQueue() {
  const { t } = useAppTranslate();
  const [state, setState] = useState<JobState>();
  const [kind, setKind] = useState<string>();
  const [ref, setRef] = useState("");
  const [toCancel, setToCancel] = useState<BackgroundJob>();
  const deferredRef = useDeferredValue(ref.trim());
  const jobs = useJobs({ state, kind, ref: deferredRef || undefined });
  const counts = useJobCounts();
  const { retry, cancel } = useJobActions();
  const totals = totalsByState(counts.data ?? []);
  const found = jobs.data?.pages.flat() ?? [];
  const kindName = (name: string) =>
    t(`backgroundJobs.kinds.${name}`, { defaultValue: name });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {JOB_STATES.map((each) => (
          <Button
            key={each}
            size="sm"
            variant={state === each ? "tinted" : "outline"}
            aria-pressed={state === each}
            onClick={() => setState(state === each ? undefined : each)}
          >
            {t(`backgroundJobs.states.${each}`)}
            <span className="tabular-nums">
              {(totals[each] ?? 0).toLocaleString("fa-IR")}
            </span>
          </Button>
        ))}
      </div>
      <div className="grid gap-3 rounded-card glass-flat p-4 sm:grid-cols-2">
        <SelectField
          aria-label={t("backgroundJobs.kind")}
          value={kind ?? "all"}
          onValueChange={(value) =>
            setKind(!value || value === "all" ? undefined : value)
          }
          options={[
            { value: "all", label: t("backgroundJobs.allKinds") },
            ...kindsOf(counts.data ?? []).map((name) => ({
              value: name,
              label: kindName(name),
            })),
          ]}
          popupVariant="flat"
        />
        <Input
          dir="ltr"
          aria-label={t("backgroundJobs.ref")}
          placeholder={t("backgroundJobs.ref")}
          value={ref}
          onChange={(event) => setRef(event.target.value)}
        />
      </div>
      {jobs.isPending && (
        <output
          aria-label={t("backgroundJobs.loading")}
          className="block space-y-3"
        >
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </output>
      )}
      {jobs.isError && (
        <Alert variant="destructive" role="alert">
          <AlertDescription className="flex items-center justify-between gap-4">
            {t("backgroundJobs.loadError")}
            <Button variant="tinted" onClick={() => void jobs.refetch()}>
              {t("backgroundJobs.reload")}
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {jobs.isSuccess && found.length === 0 && (
        <p className="py-6 text-center text-body text-muted-foreground">
          {t("backgroundJobs.empty")}
        </p>
      )}
      <ul className="space-y-3">
        {found.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            isBusy={retry.isPending || cancel.isPending}
            onRetry={() => retry.mutate(job.id)}
            onCancel={() => setToCancel(job)}
          />
        ))}
      </ul>
      {jobs.hasNextPage && (
        <Button
          variant="outline"
          loading={jobs.isFetchingNextPage}
          onClick={() => void jobs.fetchNextPage()}
        >
          {t("backgroundJobs.older")}
        </Button>
      )}
      <ConfirmDialog
        open={toCancel !== undefined}
        onOpenChange={(open) => !open && setToCancel(undefined)}
        title={t("backgroundJobs.cancelTitle")}
        description={t("backgroundJobs.cancelWarning")}
        confirmText={t("backgroundJobs.cancel")}
        cancelText={t("backgroundJobs.keep")}
        variant="destructive"
        isLoading={cancel.isPending}
        onConfirm={() => {
          if (toCancel) cancel.mutate(toCancel.id);
          setToCancel(undefined);
        }}
      />
    </div>
  );
}
