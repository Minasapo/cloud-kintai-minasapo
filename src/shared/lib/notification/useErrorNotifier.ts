import { useCallback } from "react";

import { type ErrorCode,getMessageDefinition } from "@/errors";

import type {
  NotificationPlacement,
  NotificationSource,
} from "../store/notificationSlice";
import type { AppNotificationInput } from "../useAppNotification";
import { useAppNotification } from "../useAppNotification";

const DEFAULT_ERROR_TITLE = "エラー";
const DEFAULT_ERROR_MESSAGE = "エラーが発生しました。";

type ErrorLogger = {
  error: (...args: unknown[]) => void;
};

export type ResolveErrorMessageOptions = {
  fallbackMessage?: string;
  stringifyUnknownObject?: boolean;
};

export type ErrorNotificationOptions = {
  title?: string;
  description?: string;
  fallbackMessage?: string;
  errorCode?: ErrorCode;
  dedupeKey?: string;
  autoHideMs?: number | null;
  placement?: NotificationPlacement;
  source?: NotificationSource;
  logger?: ErrorLogger;
  logMessage?: string;
  logError?: boolean;
  stringifyUnknownObject?: boolean;
};

export type UseErrorNotifierOptions = {
  logger?: ErrorLogger;
  defaultTitle?: string;
  defaultFallbackMessage?: string;
};

type NotifyErrorParams = {
  error: unknown;
  notify: (input: AppNotificationInput) => void;
  options?: ErrorNotificationOptions;
  logger?: ErrorLogger;
  defaultTitle?: string;
  defaultFallbackMessage?: string;
};

const readMessage = (value: unknown): string | undefined => {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const record = value as Record<string, unknown>;
  const message = record.message;

  return typeof message === "string" && message.length > 0
    ? message
    : undefined;
};

const readDataMessage = (error: Record<string, unknown>): string | undefined => {
  const data = error.data;
  if (typeof data !== "object" || data === null) {
    return undefined;
  }

  const dataRecord = data as Record<string, unknown>;
  const dataMessage = readMessage(dataRecord);
  if (dataMessage) {
    return dataMessage;
  }

  const errors = dataRecord.errors;
  if (!Array.isArray(errors) || errors.length === 0) {
    return undefined;
  }

  return readMessage(errors[0]);
};

export const resolveErrorMessage = (
  error: unknown,
  {
    fallbackMessage = DEFAULT_ERROR_MESSAGE,
    stringifyUnknownObject = true,
  }: ResolveErrorMessageOptions = {},
): string => {
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }

  if (typeof error === "string") {
    return error.length > 0 ? error : fallbackMessage;
  }

  if (typeof error !== "object" || error === null) {
    return error == null ? fallbackMessage : String(error);
  }

  const record = error as Record<string, unknown>;
  const dataMessage = readDataMessage(record);
  if (dataMessage) {
    return dataMessage;
  }

  const message = readMessage(record);
  if (message) {
    return message;
  }

  const errorMessage = record.error;
  if (typeof errorMessage === "string" && errorMessage.length > 0) {
    return errorMessage;
  }

  return stringifyUnknownObject ? String(error) : fallbackMessage;
};

export const notifyErrorWith = ({
  error,
  notify,
  options,
  logger,
  defaultTitle = DEFAULT_ERROR_TITLE,
  defaultFallbackMessage = DEFAULT_ERROR_MESSAGE,
}: NotifyErrorParams): string => {
  const codeMessage = options?.errorCode
    ? getMessageDefinition(options.errorCode)?.message
    : undefined;
  const fallbackMessage =
    options?.fallbackMessage ?? codeMessage ?? defaultFallbackMessage;
  const message = resolveErrorMessage(error, {
    fallbackMessage,
    stringifyUnknownObject: options?.stringifyUnknownObject ?? false,
  });
  const title = options?.title ?? codeMessage ?? defaultTitle;
  const activeLogger = options?.logger ?? logger;

  if (activeLogger && options?.logError !== false) {
    activeLogger.error(options?.logMessage ?? title, message);
  }

  notify({
    title,
    description: options?.description ?? message,
    tone: "error",
    dedupeKey: options?.dedupeKey,
    autoHideMs: options?.autoHideMs,
    placement: options?.placement,
    source: options?.source,
  });

  return message;
};

export const useErrorNotifier = ({
  logger,
  defaultTitle = DEFAULT_ERROR_TITLE,
  defaultFallbackMessage = DEFAULT_ERROR_MESSAGE,
}: UseErrorNotifierOptions = {}) => {
  const { notify } = useAppNotification();

  const notifyError = useCallback(
    (error: unknown, options?: ErrorNotificationOptions) =>
      notifyErrorWith({
        error,
        notify,
        options,
        logger,
        defaultTitle,
        defaultFallbackMessage,
      }),
    [defaultFallbackMessage, defaultTitle, logger, notify],
  );

  return { notifyError };
};
