import { type FC, useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@perpix/ui/components/accordion";
import { Button } from "@perpix/ui/components/button";
import { Chip, ChipGroup } from "@perpix/ui/components/chip";
import { Input } from "@perpix/ui/components/input";
import type { SchemaLlmRequestStatusEnum } from "@/shared/api";
import {
  ProfileListEmpty,
  ProfileListError,
  ProfileListLoading,
} from "@/shared/components/finance";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useGatewayRequests } from "../../hooks/use-gateway-requests";
import { RequestRow } from "./request-row";

const PAGE_SIZE = 20;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUSES = [undefined, "SETTLED", "RELEASED", "RESERVED"] as const;

interface Props {
  keyName: (uuid: string | null) => string;
  modelLabel: (name: string) => string;
}

const RequestList: FC<Props> = ({ keyName, modelLabel }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [status, setStatus] = useState<SchemaLlmRequestStatusEnum>();
  const [receipt, setReceipt] = useState("");
  const [offset, setOffset] = useState(0);
  const search = receipt.trim();
  const isReceipt = UUID_RE.test(search);
  const requests = useGatewayRequests({
    status,
    generationUuid: isReceipt ? search : undefined,
    offset,
    limit: PAGE_SIZE,
  });
  const items = requests.data?.items ?? [];

  return (
    <div className="flex flex-col gap-3">
      <ChipGroup aria-label={t("pages.developers.usage.statusFilter")}>
        {STATUSES.map((value) => (
          <Chip
            key={value ?? "ALL"}
            size="sm"
            variant={status === value ? "tinted" : "flat"}
            aria-pressed={status === value}
            onClick={() => {
              setStatus(value);
              setOffset(0);
            }}
          >
            {t(`pages.developers.usage.statuses.${value ?? "ALL"}`)}
          </Chip>
        ))}
      </ChipGroup>
      <Input
        dir="ltr"
        clearable
        label={t("pages.developers.usage.receiptSearchPlaceholder")}
        value={receipt}
        error={search !== "" && !isReceipt}
        errorText={
          search !== "" && !isReceipt
            ? t("pages.developers.usage.receiptSearchHint")
            : undefined
        }
        onChange={(event) => {
          setReceipt(event.target.value);
          setOffset(0);
        }}
      />
      {requests.isPending && <ProfileListLoading />}
      {requests.isError && (
        <ProfileListError onRetry={() => void requests.refetch()} />
      )}
      {requests.isSuccess && items.length === 0 && (
        <ProfileListEmpty
          title={t(
            isReceipt
              ? "pages.developers.usage.receiptNotFound"
              : "pages.developers.usage.noRequests",
          )}
        />
      )}
      <ul className="flex flex-col divide-y divide-border/60">
        {items.map((request) => (
          <RequestRow
            key={request.generation_uuid}
            request={request}
            keyName={keyName(request.token_uuid)}
            modelLabel={modelLabel(request.model_name)}
          />
        ))}
      </ul>
      {(offset > 0 || requests.data?.has_next) && (
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
          >
            {t("pages.developers.usage.prev")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!requests.data?.has_next}
            onClick={() => setOffset(offset + PAGE_SIZE)}
          >
            {t("pages.developers.usage.next")}
          </Button>
        </div>
      )}
    </div>
  );
};

/** Single requests, for checking one receipt. Loaded only once opened. */
export const RequestLog: FC<Props> = (props) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <Accordion>
      <AccordionItem value="requests">
        <AccordionTrigger>
          {t("pages.developers.usage.details")}
        </AccordionTrigger>
        <AccordionContent>
          <RequestList {...props} />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
