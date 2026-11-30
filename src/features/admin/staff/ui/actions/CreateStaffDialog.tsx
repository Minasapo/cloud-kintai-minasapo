import { AuthContext } from "@app/providers/auth/AuthContext";
import { AppConfigContext } from "@entities/app-config/model/AppConfigContext";
import { StaffType } from "@entities/staff/model/useStaffs/useStaffs";
import {
  CreateStaffInputs,
  createStaffSchema,
} from "@features/admin/staff/model/createStaffSchema";
import {
  CREATE_STAFF_DEFAULT_VALUES,
  toShiftGroupOptions,
} from "@features/admin/staff/model/staffForm";
import { useCreateStaffSubmit } from "@features/admin/staff/model/useCreateStaffSubmit";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CreateStaffInput,
  UpdateStaffInput,
} from "@shared/api/graphql/types";
import { AppButton } from "@shared/ui/button";
import { AppDialog } from "@shared/ui/feedback";
import { useDialogCloseGuard } from "@shared/ui/feedback/useDialogCloseGuard";
import { AppTabs } from "@shared/ui/tabs";
import { SectionTitle } from "@shared/ui/typography";
import { useContext, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import {
  AdminStaffFormHero,
  AdminStaffFormSurface,
} from "../components/AdminStaffFormSurface";
import { DeveloperSettingsTabContent } from "./create-staff/DeveloperSettingsTabContent";
import { GeneralCreateStaffTabContent } from "./create-staff/GeneralCreateStaffTabContent";
import { OwnerSettingsTabContent } from "./create-staff/OwnerSettingsTabContent";
import { WorkflowSettingsTabContent } from "./create-staff/WorkflowSettingsTabContent";

export default function CreateStaffDialog({
  staffs,
  refreshStaff,
  createStaff,
  updateStaff,
}: {
  staffs: StaffType[];
  refreshStaff: () => Promise<void>;
  createStaff: (input: CreateStaffInput) => Promise<void>;
  updateStaff: (input: UpdateStaffInput) => Promise<void>;
}) {
  const { getShiftGroups } = useContext(AppConfigContext);
  const { cognitoUser } = useContext(AuthContext);
  const canEditOwnerOnly = Boolean(cognitoUser?.owner);
  const [open, setOpen] = useState(false);
  const [tabIndex, setTabIndex] = useState(0);
  const methods = useForm<CreateStaffInputs>({
    mode: "onChange",
    defaultValues: CREATE_STAFF_DEFAULT_VALUES,
    resolver: zodResolver(createStaffSchema),
  });
  const {
    handleSubmit,
    reset,
    formState: { isDirty, isValid, isSubmitting },
  } = methods;
  const { dialog, requestClose, closeWithoutGuard } = useDialogCloseGuard({
    isDirty,
    isBusy: isSubmitting,
    onClose: () => {
      reset(CREATE_STAFF_DEFAULT_VALUES);
      setOpen(false);
      setTabIndex(0);
    },
  });
  const shiftGroupOptions = useMemo(
    () => toShiftGroupOptions(getShiftGroups()),
    [getShiftGroups],
  );
  const handleClickOpen = () => {
    reset(CREATE_STAFF_DEFAULT_VALUES);
    setTabIndex(0);
    setOpen(true);
  };
  const onSubmit = useCreateStaffSubmit({
    staffs,
    refreshStaff,
    createStaff,
    updateStaff,
    canEditDeveloper: canEditOwnerOnly,
    onSuccess: closeWithoutGuard,
  });

  return (
    <>
      <AppButton
        size="sm"
        onClick={handleClickOpen}
        startIcon={
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
        }
      >
        スタッフ登録
      </AppButton>

      {dialog}
      <FormProvider {...methods}>
        <AppDialog
          open={open}
          onClose={requestClose}
          maxWidth="xl"
          sx={{ zIndex: 1400 }}
          PaperSx={{
            height: "min(78vh, 880px)",
            maxWidth: "64rem",
            borderRadius: "1rem",
            bgcolor: "rgb(248 250 252)",
            p: { xs: 1.5, sm: 2 },
          }}
          contentSx={{
            p: 0,
            display: "flex",
            flexDirection: "column",
            gap: 1.25,
            minHeight: 0,
            flex: 1,
            overflow: "hidden",
          }}
          actionsSx={{ px: 0, pb: 0.5, pt: 0.5 }}
          actions={
            <>
              <AppButton
                type="button"
                variant="ghost"
                tone="neutral"
                onClick={requestClose}
              >
                キャンセル
              </AppButton>
              <AppButton
                type="button"
                variant="solid"
                disabled={!isDirty || !isValid || isSubmitting}
                loading={isSubmitting}
                onClick={handleSubmit(onSubmit)}
              >
                登録
              </AppButton>
            </>
          }
        >
          <AdminStaffFormHero
            title={
              <SectionTitle className="text-xl font-extrabold tracking-[0.01em]">
                スタッフ作成
              </SectionTitle>
            }
            description="登録するスタッフの情報と承認設定を入力してください。"
          />

          <AdminStaffFormSurface className="min-h-0 flex-1">
            <div className="h-full overflow-y-auto">
              <AppTabs
                value={tabIndex}
                onChange={setTabIndex}
                appearance="underline"
                panelPadding={0}
                tabsProps={{ "aria-label": "スタッフ登録タブ" }}
                items={[
                  {
                    value: 0,
                    label: "一般",
                    content: (
                      <GeneralCreateStaffTabContent
                        shiftGroupOptions={shiftGroupOptions}
                      />
                    ),
                  },
                  {
                    value: 1,
                    label: "ワークフロー",
                    content: (
                      <WorkflowSettingsTabContent
                        cognitoUser={cognitoUser}
                        staffs={staffs}
                      />
                    ),
                  },
                  {
                    value: 2,
                    label: "オーナー設定",
                    disabled: !canEditOwnerOnly,
                    content: <OwnerSettingsTabContent />,
                  },
                  {
                    value: 3,
                    label: "開発者向け",
                    disabled: !canEditOwnerOnly,
                    content: <DeveloperSettingsTabContent />,
                  },
                ]}
              />
            </div>
          </AdminStaffFormSurface>
        </AppDialog>
      </FormProvider>
    </>
  );
}
