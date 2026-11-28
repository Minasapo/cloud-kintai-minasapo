import { buildListAndItemTags } from "@shared/api/graphql/tagBuilder";
import type { Attendance } from "@shared/api/graphql/types";

import { buildAttendanceCacheId } from "./attendanceApi.helpers";
import {
  createAttendanceQueryFn,
  deleteAttendanceQueryFn,
  updateAttendanceQueryFn,
  upsertAttendanceByStaffAndDateQueryFn,
} from "./attendanceApi.mutationHandlers";
import { attendanceApiWithQueries } from "./attendanceApi.queries";
import type {
  CreateAttendanceMutationArg,
  DeleteAttendanceMutationArg,
  UpdateAttendanceMutationArg,
  UpsertAttendanceByStaffAndDateInput,
} from "./attendanceApi.types";

// ─── RTK Query endpoint definitions ───────────────────────────────────────────

export const attendanceApi = attendanceApiWithQueries.injectEndpoints({
  endpoints: (builder) => ({
    deleteAttendance: builder.mutation<Attendance, DeleteAttendanceMutationArg>({
      async queryFn(arg, _queryApi, _extraOptions, baseQuery) {
        return deleteAttendanceQueryFn(arg, baseQuery);
      },
      invalidatesTags: ["Attendance"],
    }),
    createAttendance: builder.mutation<Attendance, CreateAttendanceMutationArg>({
      async queryFn(arg, _queryApi, _extraOptions, baseQuery) {
        return createAttendanceQueryFn(arg, baseQuery);
      },
      invalidatesTags: (result) =>
        buildListAndItemTags(
          "Attendance",
          result ? [result] : undefined,
          (r) => r.id || buildAttendanceCacheId(r.staffId, r.workDate),
        ),
    }),
    upsertAttendanceByStaffAndDate: builder.mutation<
      Attendance,
      UpsertAttendanceByStaffAndDateInput
    >({
      async queryFn(arg, _queryApi, _extraOptions, baseQuery) {
        return upsertAttendanceByStaffAndDateQueryFn(arg, baseQuery);
      },
      invalidatesTags: (result, _error, arg) => {
        const listTag = { type: "Attendance" as const, id: "LIST" };
        if (!result) {
          return [
            listTag,
            {
              type: "Attendance" as const,
              id: buildAttendanceCacheId(arg.input.staffId, arg.input.workDate),
            },
          ];
        }
        return [
          listTag,
          {
            type: "Attendance" as const,
            id: result.id || buildAttendanceCacheId(result.staffId, result.workDate),
          },
        ];
      },
    }),
    updateAttendance: builder.mutation<Attendance, UpdateAttendanceMutationArg>({
      async queryFn(arg, _queryApi, _extraOptions, baseQuery) {
        return updateAttendanceQueryFn(arg, baseQuery);
      },
      onQueryStarted: async (_input, { dispatch, queryFulfilled, getState }) => {
        try {
          const { data: updatedAttendance } = await queryFulfilled;
          const { workDate, staffId } = updatedAttendance;

          type ApiCacheState = {
            attendanceApi?: {
              queries?: Record<
                string,
                | {
                    endpointName?: string;
                    originalArgs?: unknown;
                    status?: string;
                  }
                | undefined
              >;
            };
          };

          const queries = (getState() as ApiCacheState).attendanceApi?.queries;
          if (!queries) return;

          for (const queryEntry of Object.values(queries)) {
            if (
              !queryEntry ||
              queryEntry.endpointName !== "listAttendancesByDateRange" ||
              queryEntry.status !== "fulfilled"
            ) {
              continue;
            }

            const args = queryEntry.originalArgs as {
              staffId: string;
              startDate: string;
              endDate: string;
            };

            if (
              args.staffId !== staffId ||
              workDate < args.startDate ||
              workDate > args.endDate
            ) {
              continue;
            }

            dispatch(
              attendanceApi.util.updateQueryData(
                "listAttendancesByDateRange",
                args,
                (draft) => {
                  const index = draft.findIndex((a) => a.id === updatedAttendance.id);
                  if (index !== -1) {
                    Object.assign(draft[index], updatedAttendance);
                  }
                },
              ),
            );
          }
        } catch {
          // mutation failed, no cache update needed
        }
      },
      invalidatesTags: (result) => {
        const listTag = { type: "Attendance" as const, id: "LIST" };
        if (!result) {
          return [listTag];
        }
        return [
          listTag,
          {
            type: "Attendance" as const,
            id: result.id || buildAttendanceCacheId(result.staffId, result.workDate),
          },
        ];
      },
    }),
  }),
});

export const {
  useCreateAttendanceMutation,
  useUpsertAttendanceByStaffAndDateMutation,
  useUpdateAttendanceMutation,
  useDeleteAttendanceMutation,
} = attendanceApi;