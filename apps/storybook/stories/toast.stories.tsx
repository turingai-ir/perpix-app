import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CheckCircleIcon,
  InfoIcon,
  WarningCircleIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastPortal,
  ToastProgress,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  Toaster,
  toast,
  useToastManager,
  type ToastVariant,
} from "@perpix/ui/components/toast";
import { m } from "../i18n";

const meta = {
  title: "Components/Toast",
  component: Toast,
  args: {
    variant: "default",
    stacked: false,
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "success", "destructive", "warning", "info"],
    },
    stacked: {
      control: "boolean",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] w-full max-w-md flex-col items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Toast>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <ToastProvider>
      <Toast variant={args.variant} stacked={args.stacked}>
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <InfoIcon
            size={20}
            weight="fill"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-info"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <ToastTitle>{m["toast.projectChangesSaved"]()}</ToastTitle>
            <ToastDescription>{m["toast.captionsSynced"]()}</ToastDescription>
          </div>
        </div>
        <ToastAction render={<Button variant="glass" size="xs" />}>
          {m["toast.view"]()}
        </ToastAction>
        <ToastClose closeLabel={m["toast.closeNotification"]()} />
        <ToastProgress duration={5000} variant={args.variant ?? "default"} />
      </Toast>
    </ToastProvider>
  ),
};

function StackedToastDemo() {
  const toastManager = useToastManager();

  const triggerSample = (
    variant: ToastVariant,
    title: string,
    description: string,
  ) => {
    toastManager.add({
      title,
      description,
      data: { variant },
    });
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="w-full text-center">
        <h3 className="text-headline font-semibold text-foreground">
          {m["toast.stackedSystemTitle"]()}
        </h3>
        <p className="text-footnote text-muted-foreground">
          {m["toast.stackedSystemDescription"]()}
        </p>
      </div>

      <div className="grid w-full grid-cols-2 gap-2 pt-2">
        <Button
          variant="success"
          size="sm"
          onClick={() =>
            triggerSample(
              "success",
              m["toast.exportSuccessTitle"](),
              m["toast.exportSuccessDescription"](),
            )
          }
        >
          <CheckCircleIcon size={16} aria-hidden="true" />
          {m["toast.success"]()}
        </Button>

        <Button
          variant="destructive"
          size="sm"
          onClick={() =>
            triggerSample(
              "destructive",
              m["toast.aiConnectionErrorTitle"](),
              m["toast.aiConnectionErrorDescription"](),
            )
          }
        >
          <XCircleIcon size={16} aria-hidden="true" />
          {m["toast.error"]()}
        </Button>

        <Button
          variant="tinted"
          size="sm"
          onClick={() =>
            triggerSample(
              "warning",
              m["toast.micNoiseWarningTitle"](),
              m["toast.micNoiseWarningDescription"](),
            )
          }
        >
          <WarningCircleIcon size={16} aria-hidden="true" />
          {m["toast.warning"]()}
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            triggerSample(
              "info",
              m["toast.cloudRenderTitle"](),
              m["toast.cloudRenderDescription"](),
            )
          }
        >
          <InfoIcon size={16} aria-hidden="true" />
          {m["common.notice"]()}
        </Button>
      </div>

      <ToastPortal>
        <ToastViewport stacked>
          {toastManager.toasts.map((item) => {
            const data = item.data as { variant?: ToastVariant } | undefined;
            const variant = data?.variant ?? "default";
            return (
              <Toast key={item.id} toast={item} variant={variant} stacked>
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <ToastTitle>{item.title}</ToastTitle>
                    {item.description ? (
                      <ToastDescription>{item.description}</ToastDescription>
                    ) : null}
                  </div>
                </div>
                <ToastClose closeLabel={m["toast.closeNotification"]()} />
              </Toast>
            );
          })}
        </ToastViewport>
      </ToastPortal>
    </div>
  );
}

export const StackedNotifications: Story = {
  name: m["toast.stackedStory"](),
  render: () => (
    <ToastProvider limit={4}>
      <StackedToastDemo />
    </ToastProvider>
  ),
};

export const StandaloneVariants: Story = {
  name: m["common.allVariants"](),
  render: () => (
    <ToastProvider>
      <div className="flex w-full flex-col gap-3">
        <Toast variant="default">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <InfoIcon
              size={18}
              aria-hidden="true"
              className="shrink-0 text-primary"
            />
            <ToastTitle>{m["toast.neutralDefaultMessage"]()}</ToastTitle>
          </div>
          <ToastClose closeLabel={m["toast.closeNotification"]()} />
        </Toast>

        <Toast variant="success">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <CheckCircleIcon
              size={18}
              weight="fill"
              aria-hidden="true"
              className="shrink-0 text-success"
            />
            <ToastTitle>{m["toast.operationSucceeded"]()}</ToastTitle>
          </div>
          <ToastClose closeLabel={m["toast.closeNotification"]()} />
          <ToastProgress duration={5000} variant="success" />
        </Toast>

        <Toast variant="destructive">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <XCircleIcon
              size={18}
              weight="fill"
              aria-hidden="true"
              className="shrink-0 text-destructive"
            />
            <ToastTitle>{m["toast.criticalSystemError"]()}</ToastTitle>
          </div>
          <ToastClose closeLabel={m["toast.closeNotification"]()} />
          <ToastProgress duration={5000} variant="destructive" />
        </Toast>

        <Toast variant="warning">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <WarningCircleIcon
              size={18}
              weight="fill"
              aria-hidden="true"
              className="shrink-0 text-warning"
            />
            <ToastTitle>{m["toast.diskSpaceLow"]()}</ToastTitle>
          </div>
          <ToastClose closeLabel={m["toast.closeNotification"]()} />
          <ToastProgress duration={5000} variant="warning" />
        </Toast>

        <Toast variant="info">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <InfoIcon
              size={18}
              weight="fill"
              aria-hidden="true"
              className="shrink-0 text-info"
            />
            <ToastTitle>{m["toast.newVersionReady"]()}</ToastTitle>
          </div>
          <ToastClose closeLabel={m["toast.closeNotification"]()} />
          <ToastProgress duration={5000} variant="info" />
        </Toast>
      </div>
    </ToastProvider>
  ),
};

function ImperativeToasterDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="w-full text-center">
        <h3 className="text-headline font-semibold text-foreground">
          {m["toast.imperativeApiTitle"]()}
        </h3>
        <p className="text-footnote text-muted-foreground">
          {m["toast.imperativeApiDescription"]()}
        </p>
        {lastAction ? (
          <p className="pt-1 text-caption text-primary">{lastAction}</p>
        ) : null}
      </div>

      <div className="grid w-full grid-cols-2 gap-2 pt-2">
        <Button
          variant="success"
          size="sm"
          onClick={() => {
            toast.success(m["toast.projectSaved"](), {
              description: m["toast.cloudSyncDescription"](),
            });
          }}
        >
          <CheckCircleIcon size={16} aria-hidden="true" />
          toast.success
        </Button>

        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            toast.error(m["toast.imageProcessingError"](), {
              description: m["toast.invalidFileFormat"](),
            });
          }}
        >
          <XCircleIcon size={16} aria-hidden="true" />
          toast.error
        </Button>

        <Button
          variant="tinted"
          size="sm"
          onClick={() => {
            void toast.promise(
              new Promise((resolve) => setTimeout(resolve, 2000)),
              {
                loading: m["toast.optimizingTimeline"](),
                success: m["toast.optimizationSucceeded"](),
                error: m["toast.optimizationError"](),
              },
            );
          }}
        >
          toast.promise
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            toast(m["toast.generalNotification"](), {
              description: m["toast.newVersionAvailable"](),
              action: {
                label: m["toast.update"](),
                onClick: () => setLastAction(m["toast.updateStarted"]()),
              },
            });
          }}
        >
          toast + Action
        </Button>
      </div>

      <Toaster closeLabel={m["toast.closeNotification"]()} />
    </div>
  );
}

export const ImperativeToaster: Story = {
  name: m["toast.imperativeApiStory"](),
  render: () => <ImperativeToasterDemo />,
};
