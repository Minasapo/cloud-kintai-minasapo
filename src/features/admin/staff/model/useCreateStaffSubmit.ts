import { useAppDispatchV2 } from "@app/hooks";
import addUserToGroup from "@entities/staff/model/cognito/addUserToGroup";
import createCognitoUser from "@entities/staff/model/cognito/createCognitoUser";
import fetchStaffs from "@entities/staff/model/useStaffs/fetchStaffs";
import { StaffType } from "@entities/staff/model/useStaffs/useStaffs";
import {
  CreateStaffInput,
  UpdateStaffInput,
} from "@shared/api/graphql/types";
import { pushNotification } from "@shared/lib/store/notificationSlice";
import { useCallback } from "react";

import * as MESSAGE_CODE from "@/errors";

import { CreateStaffInputs } from "./createStaffSchema";
import { handleSyncCognitoUser } from "./handleSyncCognitoUser";
import { buildCreateStaffUpdatePayload } from "./staffForm";

type UseCreateStaffSubmitParams = {
  staffs: StaffType[];
  refreshStaff: () => Promise<void>;
  createStaff: (input: CreateStaffInput) => Promise<void>;
  updateStaff: (input: UpdateStaffInput) => Promise<void>;
  canEditDeveloper: boolean;
  onSuccess: () => void;
};

type NotifyError = (message: string) => void;

async function runStep(
  step: () => Promise<void>,
  notifyError: NotifyError,
  message: string,
) {
  try {
    await step();
    return true;
  } catch {
    notifyError(message);
    return false;
  }
}

export function useCreateStaffSubmit({
  staffs,
  refreshStaff,
  createStaff,
  updateStaff,
  canEditDeveloper,
  onSuccess,
}: UseCreateStaffSubmitParams) {
  const dispatch = useAppDispatchV2();

  const notifyError = useCallback(
    (message: string) => {
      dispatch(
        pushNotification({
          tone: "error",
          message,
        }),
      );
    },
    [dispatch],
  );

  return useCallback(
    async (data: CreateStaffInputs) => {
      const { familyName, givenName, mailAddress, role } = data;
      if (!familyName || !givenName || !mailAddress || !role) {
        throw new Error("Invalid data");
      }

      const cognitoUserCreated = await runStep(
        () => createCognitoUser(mailAddress, familyName, givenName),
        notifyError,
        MESSAGE_CODE.E10002,
      );
      if (!cognitoUserCreated) return;

      const groupAdded = await runStep(
        () => addUserToGroup(mailAddress, role),
        notifyError,
        MESSAGE_CODE.E10002,
      );
      if (!groupAdded) return;

      const cognitoUserSynced = await runStep(
        () => handleSyncCognitoUser(staffs, refreshStaff, createStaff, updateStaff),
        notifyError,
        MESSAGE_CODE.E10001,
      );
      if (!cognitoUserSynced) return;

      try {
        const latestStaffs = await fetchStaffs();
        const targetStaff = latestStaffs.find(
          (staff) =>
            (staff.mailAddress ?? "").toLowerCase() ===
            mailAddress.toLowerCase(),
        );
        if (!targetStaff) {
          notifyError("作成したスタッフが見つかりません");
          return;
        }
        const updatePayload: UpdateStaffInput = buildCreateStaffUpdatePayload({
          id: targetStaff.id,
          data,
          canEditDeveloper,
        });
        await updateStaff(updatePayload);
        await refreshStaff();
        dispatch(
          pushNotification({
            tone: "success",
            message: MESSAGE_CODE.S10002,
          }),
        );
        onSuccess();
      } catch {
        notifyError(MESSAGE_CODE.E05002);
      }
    },
    [
      canEditDeveloper,
      createStaff,
      dispatch,
      notifyError,
      onSuccess,
      refreshStaff,
      staffs,
      updateStaff,
    ],
  );
}
