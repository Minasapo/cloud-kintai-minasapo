import { normalizeAttendanceManagementEnabled } from "@entities/staff/lib/attendanceManagement";
import { graphqlClient } from "@shared/api/amplify/graphqlClient";
import { staffByCognitoUserId } from "@shared/api/graphql/documents/queries";
import { Staff, StaffByCognitoUserIdQuery } from "@shared/api/graphql/types";
import { GraphQLResult } from "aws-amplify/api";

export default async function fetchStaff(
  cognitoUserId: Staff["cognitoUserId"],
) {
  const response = (await graphqlClient.graphql({
    query: staffByCognitoUserId,
    variables: {
      cognitoUserId,
    },
    authMode: "userPool",
  })) as GraphQLResult<StaffByCognitoUserIdQuery>;

  if (response.errors) {
    throw new Error(response.errors[0].message);
  }

  if (!response.data?.staffByCognitoUserId?.items) {
    throw new Error("スタッフが見つかりませんでした。");
  }

  const staffs = response.data.staffByCognitoUserId.items.filter(
    (item): item is NonNullable<typeof item> => item !== null,
  );

  const staff = staffs[0];
  if (!staff) {
    throw new Error("スタッフが登録されていません。管理者に確認してください。");
  }

  return normalizeAttendanceManagementEnabled(staff);
}
