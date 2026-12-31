import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Input } from "@perpix/ui/components/input";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@perpix/ui/components/field";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@perpix/ui/components/card";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  LoaderCircleIcon,
  MessageSquareTextIcon,
  SendIcon,
} from "@animateicons/react/lucide";
import { useSmsTest } from "../hooks/use-sms-test";
import { SmsTestError } from "../services/send-test-sms";
import { PageHeader } from "@perpix/ui/components/page-header";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/hooks";

export function SmsTestPage() {
  const { t } = useAppTranslate();
  const schema = useMemo(
    () =>
      z.object({
        phone_number: z
          .string()
          .trim()
          .transform((value) =>
            value.replace(/[۰-۹٠-٩]/g, (digit) =>
              String(digit.charCodeAt(0) % 16),
            ),
          )
          .transform((value) =>
            value.startsWith("09") ? `+98${value.slice(1)}` : value,
          )
          .pipe(z.string().regex(/^\+989[0-9]{9}$/, t("smsTest.invalidPhone"))),
      }),
    [t],
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { phone_number: "" },
  });
  const sms = useSmsTest();
  const kind = sms.error instanceof SmsTestError ? sms.error.kind : "server";
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader
        icon={<MessageSquareTextIcon />}
        title={t("smsTest.title")}
        description={t("smsTest.description")}
      />
      <Card
        render={<section aria-labelledby="sms-form-title" />}
        padding="lg"
        className="max-w-xl"
      >
        <CardHeader>
          <CardTitle as="h2" id="sms-form-title">
            {t("smsTest.formTitle")}
          </CardTitle>
          <CardDescription>{t("smsTest.hint")}</CardDescription>
        </CardHeader>
        <form
          noValidate
          aria-busy={sms.isPending}
          onSubmit={handleSubmit((values) => {
            if (!sms.isPending && !sms.seconds) sms.mutate(values);
          })}
          className="flex flex-col gap-block"
        >
          <Field invalid={!!errors.phone_number}>
            <FieldLabel>{t("smsTest.phone")}</FieldLabel>
            <Input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="09123456789"
              disabled={sms.isPending}
              {...register("phone_number")}
            />
            <FieldDescription>{t("smsTest.phoneHint")}</FieldDescription>
            <FieldError>{errors.phone_number?.message}</FieldError>
          </Field>
          {sms.isError && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>
                {t(`smsTest.errors.${kind}`)}
                {sms.seconds > 0 && (
                  <span> {t("smsTest.wait", { count: sms.seconds })}</span>
                )}
              </AlertDescription>
            </Alert>
          )}
          {sms.isSuccess && (
            <Alert variant="success">
              <AlertDescription>
                {t("smsTest.success", { phone: sms.variables?.phone_number })}
              </AlertDescription>
            </Alert>
          )}
          <Button
            variant="tinted"
            type="submit"
            disabled={sms.isPending || sms.seconds > 0}
            className="w-full"
          >
            {sms.isPending ? (
              <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
            ) : (
              <SendIcon aria-hidden="true" />
            )}
            {t(sms.isPending ? "smsTest.pending" : "smsTest.submit")}
          </Button>
        </form>
      </Card>
      <p className="max-w-xl text-footnote leading-7 text-muted-foreground">
        {t("smsTest.budget")}
      </p>
    </div>
  );
}
