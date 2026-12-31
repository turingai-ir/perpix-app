import type { DynamicConfigForm } from "@/features/dynamic-config";
import {
  getCanonicalErrorPaths,
  parseGenerationApplicationError,
} from "@/features/generation/model/generation-application-error";

export async function handleGenerationApplicationError({
  dynamicForm,
  error,
  onFieldErrors,
  onUnmappedApplicationError,
  validationFieldErrorMessage,
}: {
  dynamicForm: DynamicConfigForm;
  error: unknown;
  onFieldErrors: () => void;
  onUnmappedApplicationError: (
    detail: unknown,
    code: number | undefined,
  ) => Promise<void>;
  validationFieldErrorMessage: string;
}): Promise<boolean> {
  const applicationError = await parseGenerationApplicationError(error);
  if (!applicationError) return false;

  const canonicalErrorPaths = getCanonicalErrorPaths(
    applicationError.detail,
  ).filter((fieldPath) => fieldPath in dynamicForm.properties);
  if (canonicalErrorPaths.length === 0) {
    await onUnmappedApplicationError(
      applicationError.detail,
      applicationError.code,
    );
    return true;
  }

  canonicalErrorPaths.forEach((fieldPath) =>
    dynamicForm.form.setError(fieldPath, {
      type: "server",
      message: validationFieldErrorMessage,
    }),
  );
  onFieldErrors();
  return true;
}
