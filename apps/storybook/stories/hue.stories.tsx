import type { Meta, StoryObj } from "@storybook/react-vite";
import { SparklesIcon } from "@animateicons/react/lucide";
import { Badge } from "@perpix/ui/components/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@perpix/ui/components/card";
import { IconWell } from "@perpix/ui/components/icon-well";
import { HUES } from "@perpix/ui/lib/hue";

const meta = {
  title: "Foundations/Hues",
  component: Card,
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One hue for one part of the product, always soft. */
export const All: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-block p-inset-lg sm:grid-cols-2">
      {HUES.map((hue) => (
        <Card key={hue} hue={hue}>
          <div className="flex items-start justify-between">
            <IconWell hue={hue}>
              <SparklesIcon />
            </IconWell>
            <Badge hue={hue} size="sm">
              {hue}
            </Badge>
          </div>
          <CardHeader>
            <CardTitle>{hue}</CardTitle>
            <CardDescription>Secondary text on the wash.</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  ),
};
