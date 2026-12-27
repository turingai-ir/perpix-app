import { useNavigate } from "react-router";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShieldCheckIcon } from "@animateicons/react/lucide";
import { useLogin } from "../hooks/use-login";
import { failureOf } from "../model/auth-failure";
import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Field, FieldError, FieldLabel } from "@perpix/ui/components/field";
import { Input } from "@perpix/ui/components/input";
import { PageHeader } from "@perpix/ui/components/page-header";
import { useAppTranslate } from "@/hooks";

export function LoginPage() {
  const { t } = useAppTranslate();
  const navigate = useNavigate();
  const schema = useMemo(
    () =>
      z.object({
        phone_number: z
          .string()
          .trim()
          .transform((value) =>
            value.replace(/[۰-۹٠-٩]/g, (digit) =>
              String(
                "۰۱۲۳۴۵۶۷۸۹".includes(digit)
                  ? "۰۱۲۳۴۵۶۷۸۹".indexOf(digit)
                  : "٠١٢٣٤٥٦٧٨٩".indexOf(digit),
              ),
            ),
          )
          .refine(
            (value) => /^(09\d{9}|\+989\d{9})$/.test(value),
            t("adminLogin.invalidPhone"),
          )
          .transform((value) =>
            value.startsWith("0") ? `+98${value.slice(1)}` : value,
          ),
        password: z.string().min(1, t("adminLogin.requiredPassword")),
      }),
    [t],
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { phone_number: "", password: "" },
  });
  const login = useLogin();
  const failure = failureOf(login.error);
  const errorKey =
    failure.kind === "invalid-credentials"
      ? "credentials"
      : failure.kind === "rate-limited"
        ? "rateLimited"
        : failure.kind === "network"
          ? "network"
          : "failed";

  return (
    <main
      dir="rtl"
      className="flex min-h-dvh items-center justify-center bg-background p-4 text-foreground sm:p-6"
    >
      <Card
        render={<section aria-labelledby="login-title" />}
        padding="lg"
        className="w-full max-w-sm gap-section"
      >
        <PageHeader
          title={<span id="login-title">{t("adminLogin.title")}</span>}
          description={t("adminLogin.description")}
          icon={<ShieldCheckIcon />}
        />
        <form
          noValidate
          onSubmit={handleSubmit((values) =>
            login.mutate(values, {
              onSuccess: () => {
                void navigate("/overview", { replace: true });
              },
            }),
          )}
          className="flex flex-col gap-block"
          aria-busy={login.isPending}
        >
          <Field invalid={!!errors.phone_number}>
            <FieldLabel>{t("adminLogin.phone")}</FieldLabel>
            <Input
              type="tel"
              dir="ltr"
              autoComplete="username"
              inputMode="tel"
              enterKeyHint="next"
              disabled={login.isPending}
              {...register("phone_number")}
            />
            <FieldError>{errors.phone_number?.message}</FieldError>
          </Field>
          <Field invalid={!!errors.password}>
            <FieldLabel>{t("adminLogin.password")}</FieldLabel>
            <Input
              type="password"
              dir="ltr"
              autoComplete="current-password"
              enterKeyHint="go"
              disabled={login.isPending}
              {...register("password")}
            />
            <FieldError>{errors.password?.message}</FieldError>
          </Field>
          {login.isError ? (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{t(`adminLogin.${errorKey}`)}</AlertDescription>
            </Alert>
          ) : null}
          {login.isSuccess ? (
            <Alert variant="success" role="status">
              <AlertDescription>{t("adminLogin.success")}</AlertDescription>
            </Alert>
          ) : null}
          <Button
            type="submit"
            variant="tinted"
            size="xl"
            className="w-full"
            loading={login.isPending}
            disabled={login.isPending || login.isSuccess}
          >
            {t(login.isPending ? "adminLogin.pending" : "adminLogin.submit")}
          </Button>
        </form>
      </Card>
    </main>
  );
}
