import { useAdminStaffEditorForm } from "@features/admin/staff/model/useAdminStaffEditorForm";
import { CircularProgress } from "@mui/material";
import { AppButton } from "@shared/ui/button";
import { ProgressBar } from "@shared/ui/feedback";
import { usePageLeaveGuard } from "@shared/ui/feedback/usePageLeaveGuard";
import { AppTabs } from "@shared/ui/tabs";
import { PageTitle } from "@shared/ui/typography";

import {
  AdminStaffFormHero,
  AdminStaffFormSurface,
  AdminStaffIdentifierChip,
} from "../components/AdminStaffFormSurface";
import { AdvancedTabContent } from "./AdvancedTabContent";
import { GeneralTabContent } from "./GeneralTabContent";
import { WorkflowTabContent } from "./WorkflowTabContent";

export default function AdminStaffEditor() {
  const {
    cognitoUser,
    staffs,
    staffLoading,
    staffError,
    tabIndex,
    setTabIndex,
    saving,
    formState: { isValid, isDirty, isSubmitting },
    register,
    control,
    setValue,
    watch,
    getValues,
    handleSubmit,
    onSubmit,
    shiftGroupOptions,
  } = useAdminStaffEditorForm();

  const { dialog } = usePageLeaveGuard({
    isDirty,
    isBusy: saving || isSubmitting,
  });

  if (staffLoading) return <ProgressBar />;
  if (staffError) {
    // Note: Error handling is now inside the hook or handled by the component.
    // In the original, it dispatched a notification.
    return null;
  }

  return (
    <div className="h-full w-full px-2 pb-3 pt-2 sm:px-4 md:px-6">
      {dialog}
      <div className="space-y-2.5">
        <AdminStaffFormHero
          title={
            <PageTitle className="text-xl font-extrabold tracking-[0.01em]">
              スタッフ編集
            </PageTitle>
          }
          description="スタッフ情報と承認設定を更新できます。"
          actions={
            <>
              <AdminStaffIdentifierChip
                label="Cognito ID:"
                value={getValues("staffId") ?? "-"}
              />
              <AdminStaffIdentifierChip
                label="スタッフID:"
                value={getValues("internalId") ?? "-"}
              />
            </>
          }
        />

        <AdminStaffFormSurface>
          <AppTabs
            value={tabIndex}
            onChange={setTabIndex}
            appearance="underline"
            panelPadding={0}
            tabsProps={{ "aria-label": "スタッフ編集タブ" }}
            items={[
              {
                value: 0,
                label: "全般",
                content: (
                  <GeneralTabContent
                    register={register}
                    control={control}
                    setValue={setValue}
                    cognitoUser={cognitoUser}
                    shiftGroupOptions={shiftGroupOptions}
                  />
                ),
              },
              {
                value: 1,
                label: "ワークフロー",
                content: (
                  <WorkflowTabContent
                    control={control}
                    setValue={setValue}
                    watch={watch}
                    cognitoUser={cognitoUser}
                    staffs={staffs}
                  />
                ),
              },
              {
                value: 2,
                label: "高度設定",
                disabled: !cognitoUser?.owner,
                content: (
                  <AdvancedTabContent control={control} setValue={setValue} />
                ),
              },
            ]}
          />
        </AdminStaffFormSurface>

        <div className="flex justify-end pb-8 pt-2">
          <AppButton
            data-testid="save-button"
            variant="solid"
            disabled={!isValid || !isDirty || saving || isSubmitting}
            startIcon={saving ? <CircularProgress size={15} /> : undefined}
            onClick={handleSubmit(onSubmit)}
          >
            保存
          </AppButton>
        </div>
      </div>
    </div>
  );
}
