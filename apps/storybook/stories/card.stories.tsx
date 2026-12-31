import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SparklesIcon } from "@animateicons/react/lucide";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardTitle,
} from "@perpix/ui/components/card";
import { m } from "../i18n";

const meta = {
  title: "Components/Card",
  component: Card,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-3xl">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "subtle", "outline", "glass", "flat"],
    },
    padding: {
      control: "select",
      options: ["none", "sm", "default", "lg"],
    },
    interactive: {
      control: "boolean",
    },
    selected: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    variant: "default",
    padding: "default",
    interactive: false,
    selected: false,
    disabled: false,
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Card {...args} className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle>{m["card.smartSubtitleProject"]()}</CardTitle>
        <CardDescription>{m["card.lastUpdated"]()}</CardDescription>
        <CardAction>
          <Badge variant="success" dot>
            {m["common.ready"]()}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-subhead text-muted-foreground">
          {m["card.projectDescription"]()}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button type="button" variant="subtle" size="sm">
          {m["common.preview"]()}
        </Button>
        <Button type="button" variant="tinted" size="sm">
          {m["card.openStudio"]()}
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-block sm:grid-cols-2 lg:grid-cols-3">
      {(["default", "subtle", "outline", "glass", "flat"] as const).map(
        (variant) => (
          <Card key={variant} variant={variant}>
            <CardHeader>
              <CardTitle>{variant}</CardTitle>
              <CardDescription>{m["card.surfaceTitle"]()}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-footnote text-muted-foreground">
                {m["card.readabilityNote"]()}
              </p>
            </CardContent>
          </Card>
        ),
      )}
    </div>
  ),
};

export const InteractiveAndSelectable: Story = {
  render: function Render() {
    const [selectedPlan, setSelectedPlan] = useState("pro");

    return (
      <div className="grid grid-cols-1 gap-block sm:grid-cols-3">
        {[
          {
            id: "starter",
            title: m["card.starterPlan"](),
            desc: m["card.starterDescription"](),
          },
          {
            id: "pro",
            title: m["card.proPlan"](),
            desc: m["card.proDescription"](),
          },
        ].map((plan) => (
          <Card
            key={plan.id}
            interactive
            selected={selectedPlan === plan.id}
            render={
              <button
                type="button"
                className="text-start"
                onClick={() => setSelectedPlan(plan.id)}
              />
            }
          >
            <CardHeader>
              <CardTitle>{plan.title}</CardTitle>
              <CardDescription>{plan.desc}</CardDescription>
              <CardAction>
                {selectedPlan === plan.id ? (
                  <Badge variant="tinted">{m["common.selected"]()}</Badge>
                ) : null}
              </CardAction>
            </CardHeader>
          </Card>
        ))}

        <Card
          interactive
          disabled
          render={<button type="button" className="text-start" />}
        >
          <CardHeader>
            <CardTitle>{m["card.enterprisePlan"]()}</CardTitle>
            <CardDescription>{m["card.comingSoon"]()}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  },
};

export const MediaCard: Story = {
  render: () => (
    <Card className="mx-auto max-w-sm">
      <CardMedia className="flex aspect-video items-center justify-center bg-linear-to-br from-magenta-brand/20 via-violet-brand/20 to-cyan-brand/20">
        <SparklesIcon className="size-8 text-primary" aria-hidden="true" />
      </CardMedia>
      <CardHeader>
        <CardTitle>{m["card.imageEnhancement"]()}</CardTitle>
        <CardDescription>{m["card.resolutionDescription"]()}</CardDescription>
      </CardHeader>
      <CardFooter className="justify-between">
        <span className="text-footnote text-muted-foreground">
          {m["card.creditCost"]()}
        </span>
        <Button type="button" variant="tinted" size="sm">
          {m["common.startProcessing"]()}
        </Button>
      </CardFooter>
    </Card>
  ),
};
