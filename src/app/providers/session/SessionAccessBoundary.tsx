import { StaffRole } from "@entities/staff/lib/staffRoleMapping";
import { createLogger } from "@shared/lib/logger";
import { AppButton } from "@shared/ui/button";
import { FullPageLoading } from "@shared/ui/feedback/LoadingPrimitives";
import Footer from "@shared/ui/footer/Footer";
import HeaderBar from "@shared/ui/header/HeaderBar";
import { AppShell } from "@shared/ui/layout";
import { type ReactNode, useState } from "react";

import logo from "@/images/logo.svg";

import { useSession } from "./useSession";

const logger = createLogger("SessionAccessBoundary");
const businessRoles = [
  StaffRole.STAFF,
  StaffRole.ADMIN,
  StaffRole.STAFF_ADMIN,
  StaffRole.OPERATOR,
];

export function SessionAccessBoundary({ children }: { children: ReactNode }) {
  const { authStatus, isLoading, hasRole, signOut } = useSession();
  const [signOutError, setSignOutError] = useState(false);

  if (authStatus === "configuring" || (authStatus === "authenticated" && isLoading)) {
    return <FullPageLoading message="利用権限を確認しています..." />;
  }

  if (authStatus !== "authenticated" || businessRoles.some(hasRole)) {
    return children;
  }

  const handleSignOut = async () => {
    setSignOutError(false);
    try {
      await signOut();
    } catch (error) {
      logger.error("Failed to sign out", error);
      setSignOutError(true);
    }
  };

  return (
    <AppShell
      header={
        <HeaderBar
          logo={<img src={logo} alt="クラウド勤怠のロゴ" className="h-8 w-10 object-contain" />}
          navigation={null}
          signInOutButton={
            <AppButton onClick={() => { void handleSignOut(); }}>ログアウト</AppButton>
          }
        />
      }
      main={
        <div className="mx-auto flex max-w-xl flex-col items-center justify-center gap-4 p-6">
          <div role="alert">
            このアカウントには利用権限が設定されていません。管理者にお問い合わせください。
          </div>
          {signOutError && <p role="alert">ログアウトに失敗しました。再度お試しください。</p>}
        </div>
      }
      footer={<Footer />}
    />
  );
}
