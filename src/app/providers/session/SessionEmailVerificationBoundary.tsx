import type { CognitoUser } from "@entities/staff/model/useCognitoUser";
import { createLogger } from "@shared/lib/logger";
import { AppButton } from "@shared/ui/button";
import { InlineAlert } from "@shared/ui/feedback/InlineAlert";
import { FullPageLoading } from "@shared/ui/feedback/LoadingPrimitives";
import Footer from "@shared/ui/footer/Footer";
import { AppTextField } from "@shared/ui/form/AppTextField";
import HeaderBar from "@shared/ui/header/HeaderBar";
import { AppShell } from "@shared/ui/layout";
import {
  confirmUserAttribute,
  fetchAuthSession,
  sendUserAttributeVerificationCode,
} from "aws-amplify/auth";
import { type FormEvent, type ReactNode, useState } from "react";

import logo from "@/images/logo.svg";

import { ThemeProviderBridge } from "../theme/ThemeProviderBridge";
import { useSession } from "./useSession";

const logger = createLogger("SessionEmailVerification");
const verificationErrors: Record<string, string> = {
  CodeMismatchException: "確認コードが正しくありません。メールに記載されたコードを入力してください。",
  ExpiredCodeException: "確認コードの有効期限が切れています。コードを再送信してください。",
  LimitExceededException: "試行回数の上限に達しました。しばらくしてから再度お試しください。",
  TooManyRequestsException: "リクエストが集中しています。しばらくしてから再度お試しください。",
  CodeDeliveryFailureException: "確認メールを送信できませんでした。時間をおいて再送信してください。",
  NotAuthorizedException: "セッションが切れています。ログアウトして再度ログインしてください。",
};

function EmailVerification({
  user,
  signOut,
}: {
  user: CognitoUser;
  signOut: () => void;
}) {
  const [stage, setStage] = useState<"send" | "code" | "refresh">("send");
  const [pending, setPending] = useState<"send" | "confirm" | "refresh" | "signOut" | null>(null);
  const [code, setCode] = useState("");
  const [destination, setDestination] = useState("");
  const [error, setError] = useState("");
  const disabled = pending !== null;

  const reportError = (cause: unknown, fallback: string) => {
    const name = cause instanceof Error ? cause.name : "UnknownError";
    logger.error("Email verification operation failed", { name });
    setError(verificationErrors[name] ?? fallback);
  };

  const refreshVerifiedSession = async () => {
    const session = await fetchAuthSession({ forceRefresh: true });
    const payload = session.tokens?.idToken?.payload;
    if (
      payload?.sub !== user.id ||
      (payload.email_verified !== true && payload.email_verified !== "true")
    ) {
      throw new Error("Verified email was not reflected in the session");
    }
  };

  const handleSend = async () => {
    setPending("send");
    setError("");
    try {
      const details = await sendUserAttributeVerificationCode({ userAttributeKey: "email" });
      setDestination(details.destination ?? user.mailAddress);
      setCode("");
      setStage("code");
    } catch (cause) {
      reportError(cause, "確認メールを送信できませんでした。通信状態を確認して再試行してください。");
    } finally {
      setPending(null);
    }
  };

  const handleConfirm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!code.trim()) {
      setError("確認コードを入力してください。");
      return;
    }
    setPending("confirm");
    setError("");
    let confirmed = false;
    try {
      await confirmUserAttribute({
        userAttributeKey: "email",
        confirmationCode: code.trim(),
      });
      confirmed = true;
      setStage("refresh");
      await refreshVerifiedSession();
    } catch (cause) {
      reportError(
        cause,
        confirmed
          ? "メール認証の反映を確認できませんでした。「認証状態を再確認」を押してください。"
          : "確認コードを検証できませんでした。通信状態を確認して再試行してください。",
      );
    } finally {
      setPending(null);
    }
  };

  const handleRefresh = async () => {
    setPending("refresh");
    setError("");
    try {
      await refreshVerifiedSession();
    } catch (cause) {
      reportError(cause, "メール認証済みの状態を確認できませんでした。メール認証を完了してから再試行してください。");
    } finally {
      setPending(null);
    }
  };

  const handleSignOut = async () => {
    setPending("signOut");
    setError("");
    try {
      await signOut();
    } catch (cause) {
      reportError(cause, "ログアウトに失敗しました。再度お試しください。");
    } finally {
      setPending(null);
    }
  };

  return (
    <AppShell
      header={
        <HeaderBar
          logo={<img src={logo} alt="クラウド勤怠のロゴ" className="h-8 w-10 object-contain" />}
          navigation={null}
          signInOutButton={
            <AppButton
              variant="ghost"
              tone="neutral"
              size="sm"
              disabled={disabled}
              onClick={() => { void handleSignOut(); }}
            >
              ログアウト
            </AppButton>
          }
        />
      }
      main={
        <section
          aria-labelledby="email-verification-title"
          className="mx-auto my-8 flex w-full max-w-lg flex-col gap-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="space-y-2">
            <h1 id="email-verification-title" className="text-xl font-semibold">
              メールアドレスを確認してください
            </h1>
            <p className="text-sm leading-6 text-slate-600">
              アプリを利用するにはメール認証が必要です。登録したメールアドレスに確認コードを送信し、認証を完了してください。
            </p>
          </div>
          {error && <InlineAlert tone="error">{error}</InlineAlert>}
          {!user.mailAddress && (
            <InlineAlert tone="error">
              メールアドレスを取得できません。ログアウトして再ログインするか、管理者に登録内容を確認してください。
            </InlineAlert>
          )}
          {stage === "send" && (
            <>
              <p className="break-all text-sm">{user.mailAddress}</p>
              <AppButton
                disabled={disabled || !user.mailAddress}
                loading={pending === "send"}
                onClick={() => { void handleSend(); }}
              >
                確認コードを送信
              </AppButton>
            </>
          )}
          {stage === "code" && (
            <form onSubmit={(event) => { void handleConfirm(event); }} className="flex flex-col gap-4">
              <p role="status" className="break-all text-sm">
                {destination} に確認コードを送信しました。
              </p>
              <AppTextField
                label="確認コード"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                autoComplete="one-time-code"
                inputProps={{ inputMode: "numeric" }}
                required
                fullWidth
                disabled={disabled}
              />
              <AppButton type="submit" disabled={disabled || !code.trim()} loading={pending === "confirm"}>
                コードを確認
              </AppButton>
              <AppButton
                variant="outline"
                disabled={disabled}
                loading={pending === "send"}
                onClick={() => { void handleSend(); }}
              >
                コードを再送信
              </AppButton>
            </form>
          )}
          {stage === "refresh" && (
            <p role="status" className="text-sm">
              コードの確認が完了しました。メール認証済みの状態を確認しています。
            </p>
          )}
          <AppButton
            variant="ghost"
            disabled={disabled}
            loading={pending === "refresh"}
            onClick={() => { void handleRefresh(); }}
          >
            認証状態を再確認
          </AppButton>
        </section>
      }
      footer={<Footer />}
    />
  );
}

export function SessionEmailVerificationBoundary({ children }: { children: ReactNode }) {
  const { authStatus, cognitoUser, isLoading, signOut } = useSession();

  if (authStatus === "configuring" || (authStatus === "authenticated" && isLoading)) {
    return <FullPageLoading message="メール認証の状態を確認しています..." />;
  }

  if (authStatus === "authenticated" && cognitoUser && !cognitoUser.emailVerified) {
    return (
      <ThemeProviderBridge>
        <EmailVerification key={cognitoUser.id} user={cognitoUser} signOut={signOut} />
      </ThemeProviderBridge>
    );
  }

  return children;
}
