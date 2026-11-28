import fetchStaff from "@entities/staff/model/useStaff/fetchStaff";
import { Staff } from "@shared/api/graphql/types";
import { Logger } from "@shared/lib/logger";
import { pushNotification } from "@shared/lib/store/notificationSlice";
import { useCallback, useRef, useState } from "react";
import { useDispatch } from "react-redux";

import * as MESSAGE_CODE from "@/errors";

type UseStaffRefreshParams = {
  cognitoId: string | undefined;
  dispatch: ReturnType<typeof useDispatch>;
};

type StaffState = {
  cognitoId?: string;
  staff?: Staff;
  loading: boolean;
  hasError: boolean;
};

const logger = new Logger("useStaffRefresh");

export function useStaffRefresh({
  cognitoId,
  dispatch,
}: UseStaffRefreshParams) {
  const [state, setState] = useState<StaffState>({
    loading: true,
    hasError: false,
  });
  const requestIdRef = useRef(0);
  const refreshStaff = useCallback(async () => {
    if (!cognitoId) return;
    const requestId = ++requestIdRef.current;
    setState({ cognitoId, loading: true, hasError: false });
    try {
      const latestStaff = await fetchStaff(cognitoId);
      if (!latestStaff?.id || latestStaff.cognitoUserId !== cognitoId) {
        throw new Error("ログインユーザーに対応するスタッフ情報が不正です。");
      }
      if (requestId !== requestIdRef.current) return;
      setState({
        cognitoId,
        staff: latestStaff,
        loading: false,
        hasError: false,
      });
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      logger.error("Failed to fetch staff", error);
      setState({ cognitoId, loading: false, hasError: true });
      dispatch(
        pushNotification({ tone: "error", message: MESSAGE_CODE.E00001 }),
      );
    }
  }, [cognitoId, dispatch]);
  const isCurrentUser = state.cognitoId === cognitoId;
  return {
    staff: isCurrentUser ? state.staff : undefined,
    staffLoading: !isCurrentUser || state.loading,
    staffError: isCurrentUser && state.hasError,
    refreshStaff,
  };
}
