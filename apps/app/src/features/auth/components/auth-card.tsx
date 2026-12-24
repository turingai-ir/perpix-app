import type { FC, ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { AuthReaction } from "./auth-reaction";

interface AuthCardProps {
  title: string;
  description: string;
  footer?: ReactNode;
  children: ReactNode;
  reaction?: { id: number; kind: "password" | "code"; message: string };
}

export const AuthCard: FC<AuthCardProps> = ({
  title,
  description,
  footer,
  children,
  reaction,
}) => (
  <div className="relative isolate w-full max-w-full">
    <Card className="w-full max-w-sm">
      <CardHeader>
        <div data-slot="card-title">
          <Typography variant="title-2">{title}</Typography>
        </div>
        <CardDescription>
          <Typography variant="body">{description}</Typography>
        </CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
      {footer ? <CardFooter>{footer}</CardFooter> : null}
    </Card>
    {reaction ? (
      <AuthReaction
        key={reaction.id}
        kind={reaction.kind}
        message={reaction.message}
      />
    ) : null}
  </div>
);
