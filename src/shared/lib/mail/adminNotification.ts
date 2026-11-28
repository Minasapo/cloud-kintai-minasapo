import { graphqlClient } from "@shared/api/amplify/graphqlClient";
import { sendMail } from "@shared/api/graphql/documents/queries";

import * as MESSAGE_CODE from "@/errors";

const ADMIN_NOTIFICATION_ROLES = ["Admin", "StaffAdmin"] as const;

type AdminNotificationStaff = {
  role: string;
  mailAddress?: string | null;
};

const parseOverrideRecipients = (): string[] => {
  const raw = (
    import.meta.env.VITE_ADMIN_NOTIFICATION_EMAILS as string | undefined
  )
    ?.split(/[,\n]/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  return raw ?? [];
};

const ADMIN_NOTIFICATION_OVERRIDE_RECIPIENTS = parseOverrideRecipients();

const resolveRecipientsFromStaffs = (staffs: AdminNotificationStaff[]) =>
  staffs
    .filter(
      (staff) =>
        ADMIN_NOTIFICATION_ROLES.some((role) => role === staff.role),
    )
    .map((staff) => staff.mailAddress?.trim())
    .filter((address): address is string => Boolean(address));

export const resolveAdminNotificationRecipients = (
  staffs: AdminNotificationStaff[],
): string[] => {
  if (ADMIN_NOTIFICATION_OVERRIDE_RECIPIENTS.length > 0) {
    return ADMIN_NOTIFICATION_OVERRIDE_RECIPIENTS;
  }

  const recipients = resolveRecipientsFromStaffs(staffs);
  if (recipients.length === 0) {
    throw new Error(MESSAGE_CODE.E00002);
  }

  return recipients;
};

export const formatStaffDisplayName = (
  familyName?: string | null,
  givenName?: string | null,
  fallback = "スタッフ",
): string => {
  const safeFamily = familyName?.trim() ?? "";
  const safeGiven = givenName?.trim() ?? "";

  if (safeFamily && safeGiven) {
    return `${safeFamily} ${safeGiven}`;
  }

  if (safeFamily || safeGiven) {
    return safeFamily || safeGiven;
  }

  return fallback;
};

export const formatBelongingLabel = (
  staff?: {
    shiftGroup?: string | null;
    workType?: string | null;
  } | null,
): string => {
  const shiftGroup = staff?.shiftGroup?.trim();
  if (shiftGroup) {
    return shiftGroup;
  }

  const workType = staff?.workType?.trim();
  if (workType) {
    return workType;
  }

  return "未設定";
};

type AdminNotificationPayload = {
  staffs: AdminNotificationStaff[];
  subject: string;
  body: string;
};

export const sendAdminNotificationMail = async ({
  staffs,
  subject,
  body,
}: AdminNotificationPayload) => {
  const to = resolveAdminNotificationRecipients(staffs);
  if (!subject?.trim() || !body?.trim()) {
    throw new Error(MESSAGE_CODE.E00002);
  }

  await graphqlClient.graphql({
    query: sendMail,
    authMode: "userPool",
    variables: {
      data: {
        to,
        subject,
        body,
      },
    },
  });
};
