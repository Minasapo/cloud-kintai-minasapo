import {
  ApproverMultipleMode,
  ApproverSettingMode,
} from "@shared/api/graphql/types";
import { z } from "zod";

import { CreateStaffFormValues } from "./staffForm";

export const createStaffSchema = z.object({
  familyName: z.string().min(1, "姓を入力してください"),
  givenName: z.string().min(1, "名を入力してください"),
  mailAddress: z.string().email("有効なメールアドレスを入力してください"),
  role: z.string().min(1, "ロールを選択してください"),
  owner: z.boolean(),
  sortKey: z.string().nullable().optional(),
  usageStartDate: z.string().nullable().optional(),
  workType: z.string().nullable().optional(),
  shiftGroup: z.string().nullable().optional(),
  attendanceManagementEnabled: z.boolean().optional(),
  approverSetting: z.nativeEnum(ApproverSettingMode).nullable().optional(),
  approverSingle: z.string().nullable().optional(),
  approverMultiple: z.array(z.string()).nullable().optional(),
  approverMultipleMode: z
    .nativeEnum(ApproverMultipleMode)
    .nullable()
    .optional(),
  developer: z.boolean().optional(),
});

export type CreateStaffInputs = CreateStaffFormValues &
  z.infer<typeof createStaffSchema>;
