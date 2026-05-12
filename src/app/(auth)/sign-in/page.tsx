import { SignInForm } from "./sign-in-form";

const ERROR_MESSAGES: Record<string, string> = {
  CredentialsSignin: "Invalid email or password.",
  OAuthAccountNotLinked:
    "An account with this email already exists. Sign in with the original method first, then link the provider from your account settings.",
  OAuthSignin: "Could not start sign-in with this provider. Try again.",
  OAuthCallback: "Provider sign-in failed. Try again.",
  OAuthCreateAccount: "Could not create an account from this provider.",
  EmailCreateAccount: "Could not create an account.",
  Callback: "Sign-in callback failed. Try again.",
  AccessDenied: "Access denied.",
  Verification: "The sign-in link is invalid or has expired.",
  Configuration: "Auth is misconfigured. Check the server logs.",
};

type SearchParams = Promise<{ error?: string; callbackUrl?: string }>;

export default async function SignInPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { error, callbackUrl } = await searchParams;
  const message = error
    ? ERROR_MESSAGES[error] ?? "Something went wrong. Try again."
    : null;

  return (
    <SignInForm
      initialError={message}
      callbackUrl={callbackUrl ?? "/dashboard"}
    />
  );
}
