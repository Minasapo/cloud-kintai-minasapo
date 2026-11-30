import { AuthContext } from "@app/providers/auth/AuthContext";
import SignInOutButtonView from "@shared/ui/header/SignInOutButton";
import { useContext } from "react";

export function SignInOutButton() {
  const { signOut, signIn, cognitoUser, authStatus } = useContext(AuthContext);
  const isAuthenticated = authStatus === "authenticated";

  return (
    <SignInOutButtonView
      isAuthenticated={isAuthenticated}
      isConfiguring={authStatus === "configuring"}
      staffName={cognitoUser?.familyName}
      onSignIn={signIn}
      onSignOut={signOut}
    />
  );
}
