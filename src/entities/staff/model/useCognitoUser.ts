import { useAuthenticator } from "@aws-amplify/ui-react";
import {
  mapCognitoGroupsToStaffRoles,
  StaffRole,
} from "@entities/staff/lib/staffRoleMapping";
import { createLogger } from "@shared/lib/logger";
import { fetchAuthSession } from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";
import { useCallback, useEffect, useState } from "react";

const logger = createLogger("CognitoUser");

export interface CognitoUser {
  id: string;
  givenName: string;
  familyName: string;
  mailAddress: string;
  owner: boolean;
  roles: StaffRole[];
  emailVerified: boolean;
}

export function mapTokenCognitoGroupsToRoles(groups: readonly string[]): StaffRole[] {
  return mapCognitoGroupsToStaffRoles(groups, {
    unknownGroupFallback: StaffRole.GUEST,
    emptyGroupsFallback: [StaffRole.GUEST],
  });
}

export default function useCognitoUser() {
  const { user, authStatus } = useAuthenticator((context) => [
    context.user?.userId,
    context.authStatus,
  ]);
  const userId = user?.userId;
  const [loading, setLoading] = useState(true);
  const [cognitoUser, setCognitoUser] = useState<
    CognitoUser | null | undefined
  >(undefined);

  useEffect(() => {
    if (authStatus === "configuring") return;

    let isMounted = true;
    let resolving = false;

    const resolveCognitoUser = async (background = false) => {
      if (resolving) return;
      resolving = true;
      if (!background) setLoading(true);

      if (authStatus !== "authenticated") {
        if (isMounted) {
          setCognitoUser(null);
          setLoading(false);
        }
        resolving = false;
        return;
      }

      try {
        const session = await fetchAuthSession();
        const idToken = session.tokens?.idToken;
        const payload = idToken?.payload;

        if (!payload) {
          throw new Error("Missing ID token payload");
        }

        const sub = typeof payload.sub === "string" ? payload.sub : undefined;
        if (!sub) {
          throw new Error("Missing user sub");
        }

        const userGroups = Array.isArray(payload["cognito:groups"])
          ? ([...payload["cognito:groups"]] as string[])
          : [];

        const ownerRaw = payload["custom:owner"];
        const owner = ownerRaw === "1" || ownerRaw === 1 || ownerRaw === true;

        const emailVerifiedRaw = payload.email_verified;
        const emailVerified =
          typeof emailVerifiedRaw === "string"
            ? emailVerifiedRaw === "true"
            : Boolean(emailVerifiedRaw);

        const mappedRoles = mapTokenCognitoGroupsToRoles(userGroups);

        if (isMounted) {
          const nextUser: CognitoUser = {
            id: sub,
            givenName:
              typeof payload.given_name === "string" ? payload.given_name : "",
            familyName:
              typeof payload.family_name === "string"
                ? payload.family_name
                : "",
            mailAddress: typeof payload.email === "string" ? payload.email : "",
            owner,
            roles: mappedRoles,
            emailVerified,
          };
          setCognitoUser((previous) =>
            previous &&
            previous.id === nextUser.id &&
            previous.givenName === nextUser.givenName &&
            previous.familyName === nextUser.familyName &&
            previous.mailAddress === nextUser.mailAddress &&
            previous.owner === nextUser.owner &&
            previous.emailVerified === nextUser.emailVerified &&
            previous.roles.length === nextUser.roles.length &&
            previous.roles.every((role, index) => role === nextUser.roles[index])
              ? previous
              : nextUser,
          );
          setLoading(false);
        }
      } catch (error) {
        logger.error("Failed to load cognito user", error);
        if (isMounted) {
          setCognitoUser(null);
          setLoading(false);
        }
      } finally {
        resolving = false;
      }
    };

    void resolveCognitoUser();
    const unsubscribe = Hub.listen("auth", ({ payload }) => {
      if (payload.event === "tokenRefresh") {
        void resolveCognitoUser(true);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [userId, authStatus]);

  const isCognitoUserRole = useCallback((role: StaffRole) => {
    if (!cognitoUser) {
      return false;
    }

    return cognitoUser.roles.includes(role);
  }, [cognitoUser]);

  return { loading, cognitoUser, isCognitoUserRole };
}
