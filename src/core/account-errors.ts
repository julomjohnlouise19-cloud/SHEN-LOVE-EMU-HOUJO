export class AccountError extends Error {
  constructor(
    message: string,
    public kind:
      | "rate"
      | "delivery"
      | "confirm"
      | "credentials"
      | "configuration"
      | "access"
      | "other" = "other",
    public waitSeconds = 0,
  ) {
    super(message);
    this.name = "AccountError";
  }
}
export function accountError(value: unknown): AccountError {
  if (value instanceof AccountError) return value;
  const error = value as {
    code?: string;
    message?: string;
    status?: number;
  } | null;
  const code = error?.code ?? "",
    message = error?.message ?? "";
  if (/captcha/.test(code) || /captcha.*(fail|missing|invalid)/i.test(message))
    return new AccountError(
      "Sign-in verification needs an update. Ask your teacher to check the website’s sign-in protection settings.",
      "configuration",
    );
  if (
    code === "user_banned" ||
    /your account is (?:paused|banned)|account.*classroom access.*banned/i.test(
      message,
    )
  )
    return new AccountError(
      "This account is banned from classroom access. Contact your teacher to request a review.",
      "access",
    );
  if (
    code === "over_email_send_rate_limit" ||
    /email.*rate.*(limit|exceed)/i.test(message)
  )
    return new AccountError(
      "The account email service has reached its sending limit. Existing accounts can still sign in. Please try again later or ask your teacher for help.",
      "rate",
      60,
    );
  if (code === "over_request_rate_limit" || error?.status === 429)
    return new AccountError(
      "Too many requests. Take a moment before trying again.",
      "rate",
      60,
    );
  if (code === "signup_disabled" || /signups? (?:are )?disabled/i.test(message))
    return new AccountError(
      "New registrations are turned off. Ask your teacher to enable new signups. Existing students can still sign in.",
      "configuration",
    );
  if (
    code === "email_provider_disabled" ||
    /email (?:logins?|provider) (?:is |are )?disabled/i.test(message)
  )
    return new AccountError(
      "Email sign-in is turned off. Ask your teacher to enable the email provider.",
      "configuration",
    );
  if (code === "otp_disabled")
    return new AccountError(
      "Email-code verification needs an account setting update. Ask your teacher to check the email verification setup.",
      "configuration",
    );
  if (code === "otp_expired")
    return new AccountError(
      "That code is incorrect, expired or already used. Check the latest email, or request one new code when the countdown ends.",
    );
  if (
    /error sending (?:confirmation|recovery|reset|magic link|invite)?\s*email|failed to send (?:confirmation|recovery|reset)?\s*email/i.test(
      message,
    )
  )
    return new AccountError(
      "The email could not be sent. Ask your teacher to check the classroom email sender.",
      "delivery",
      60,
    );
  if (
    code === "email_address_not_authorized" ||
    /email address.*not authorized|only send.*team/i.test(message)
  )
    return new AccountError(
      "Email delivery is restricted to the project team. Ask your teacher to configure the classroom email sender before trying again.",
      "configuration",
    );
  if (code === "email_not_confirmed" || /email not confirmed/i.test(message))
    return new AccountError(
      "Verify your email before signing in. Enter the complete code from your inbox or spam folder, or request one new code.",
      "confirm",
    );
  if (
    code === "invalid_credentials" ||
    /invalid login credentials/i.test(message)
  )
    return new AccountError(
      "That email or password does not match. Please check your details and try again.",
      "credentials",
    );
  if (
    code.startsWith("PGRST") ||
    /failed to fetch|networkerror|fetch failed/i.test(message)
  )
    return new AccountError(
      "We could not reach your saved data. Check your connection and try again.",
    );
  return new AccountError(
    (message || "Please try again in a moment.")
      .replace(/supabase/gi, "the account service")
      .slice(0, 500),
  );
}
