import { AccountError } from "../core/account-errors";
import { emailCode, registrationEmail } from "../core/email-verification";
import {
  emailWait,
  resendConfirmation,
  requestPasswordReset,
} from "../store/email";
import {
  cloudEnabled,
  finishPasswordRecovery,
  dismissPasswordRecovery,
  passwordRecoveryActive,
} from "../store/cloud";
import {
  currentUser,
  login,
  verifyEmailCode,
  register,
  guestSession,
} from "../store";
import {
  button,
  field,
  h,
  input,
  modal,
  toast,
  setButtonDisabled,
} from "./dom";
import { icon } from "./svg";
import { go, refresh, entryDestination } from "./actions";
import { termsModal } from "./terms";
import { sectionSelect } from "./sections";
export function authModal(registerFirst = false, recoverFirst = false) {
  let joining = registerFirst;
  let model = {
    email: "",
    name: "",
    section: "",
    grade: "7",
    termsAccepted: false,
  };
  let timer: ReturnType<typeof setInterval> | undefined;
  let view = 0;
  const { dialog, close } = modal("Lab account", [], true);
  dialog.classList.add("auth-dialog");
  function stageTitle(title: string) {
    dialog.setAttribute("aria-label", title);
    dialog.querySelector(".modal-identity h2")!.textContent = title;
    dialog
      .querySelector(".dialog-close")
      ?.setAttribute("title", `Close ${title}`);
  }
  const body = h("div", { class: "auth-layout" });
  body.addEventListener("focusin", (event) => {
    if (
      event.target instanceof HTMLElement &&
      event.target.matches("input, select")
    )
      event.target.closest(".auth-fields")?.classList.add("has-edited");
  });
  dialog.append(body);
  dialog.addEventListener("close", () => {
    view++;
    clearInterval(timer);
    if (
      recoverFirst &&
      new URLSearchParams(location.search).get("flow") === "recovery"
    )
      history.replaceState(null, "", `${location.pathname}${location.hash}`);
  });
  const changeMode = (value: boolean) => {
    joining = value;
    render();
  };
  function resetPanel() {
    stageTitle("Account recovery");
    const currentView = ++view;
    let sending = false,
      requestedAddress = "";
    clearInterval(timer);
    const address = input(
      "reset-email",
      "you@example.com",
      model.email,
      "email",
    );
    address.autocomplete = "email";
    address.setAttribute("aria-describedby", "reset-email-help");
    const error = h("p", { class: "form-error", role: "alert" });
    const info = h(
      "p",
      { class: "auth-reset-status", role: "status" },
      recoverFirst
        ? "We couldn’t verify this reset link. It may have expired, already been used, or opened in a different browser. Request one new link below, then open it in the same browser where you requested it."
        : "",
    );
    const send = button(
      "Send reset link",
      () => undefined,
      "button primary full",
      { type: "submit" },
    );
    const form = h(
      "form",
      {
        class: "auth-reset-form",
        onSubmit: async (event: SubmitEvent) => {
          event.preventDefault();
          if (send.disabled) return;
          sending = true;
          address.disabled = true;
          setButtonDisabled(send, true);
          send.setAttribute("aria-busy", "true");
          error.textContent = "";
          info.textContent = "";
          try {
            model.email = address.value.trim();
            requestedAddress = model.email;
            await requestPasswordReset(model.email);
            if (!dialog.open || view !== currentView) return;
            info.textContent =
              "If this email has an account, a reset link will arrive shortly. Check your inbox and spam folder, then open it in this same browser.";
          } catch (value) {
            if (!dialog.open || view !== currentView) return;
            error.textContent =
              value instanceof Error ? value.message : "Please try again.";
          } finally {
            sending = false;
            address.disabled = false;
            send.removeAttribute("aria-busy");
            await update();
          }
        },
      },
      field("Account email", address),
      error,
      info,
      send,
    );
    async function update() {
      const email = address.value;
      const wait = await emailWait(email);
      if (!dialog.open || view !== currentView || email !== address.value)
        return;
      setButtonDisabled(send, sending || wait > 0);
      send.textContent = sending
        ? "Requesting your link…"
        : wait
          ? `Request again in ${wait}s`
          : "Send reset link";
    }
    address.addEventListener("input", () => {
      model.email = address.value;
      if (requestedAddress && address.value.trim() !== requestedAddress) {
        info.textContent = "";
        error.textContent = "";
      }
      void update();
    });
    body.replaceChildren(
      art(),
      h(
        "section",
        { class: "auth-fields auth-reset-panel" },
        h("p", { class: "eyebrow" }, "LET’S GET YOU BACK IN"),
        h("h3", null, "Reset your password"),
        h(
          "p",
          { class: "muted", id: "reset-email-help" },
          "Use the email you joined the lab with. We’ll send one private reset link.",
        ),
        form,
        h(
          "div",
          { class: "auth-reset-alternative" },
          h("p", null, "Remember your password?"),
          button(
            "Sign in instead",
            () => changeMode(false),
            "button outline full",
            { "aria-label": "Back to sign in" },
          ),
        ),
      ),
    );
    void update();
    timer = setInterval(() => {
      void update();
    }, 1000);
  }
  function art() {
    return h("aside", {
      class: "auth-story journal-scene",
      "aria-hidden": true,
    });
  }
  // An SMTP failure can roll back the signup transaction. A resend for a
  // missing account can return success without ever generating an email.
  function signupDeliveryFailure(failure: AccountError) {
    ++view;
    clearInterval(timer);
    stageTitle("Create account");
    const heading = h("h3", { tabindex: -1 }, "Email delivery needs attention");
    body.replaceChildren(
      h(
        "div",
        { class: "auth-fields auth-confirmation" },
        heading,
        h("div", { class: "auth-email" }, h("strong", null, model.email)),
        h("p", { class: "form-error", role: "alert" }, failure.message),
        h(
          "p",
          null,
          "Your account may not have been created. Check your address and re-enter your password to try again once the sender is working.",
        ),
        button(
          "Back to signup details",
          () => changeMode(true),
          "button primary full",
        ),
        button("Sign in instead", () => changeMode(false), "text-button full"),
        guestOption(),
      ),
    );
    dialog.scrollTop = 0;
    heading.focus({ preventScroll: true });
  }
  function guestOption() {
    return button(
      "Explore as guest",
      async () => {
        await guestSession();
        close();
        go(entryDestination());
      },
      "text-button full",
    );
  }
  async function confirmation(accepted = false) {
    stageTitle("Verify your email");
    const currentView = ++view;
    let sending = false,
      verifying = false;
    clearInterval(timer);
    const message = h("p", { class: "form-error", role: "alert" });
    const status = h("p", { class: "auth-reset-status", role: "status" });
    const heading = h("h3", { tabindex: -1 });
    const description = h("p");
    const destination = entryDestination("");
    const code = input("email-code", "Enter code", "", "text");
    code.inputMode = "numeric";
    code.autocomplete = "one-time-code";
    code.maxLength = 16;
    code.pattern = "(?:[0-9]{6}|[0-9]{8})";
    code.classList.add("email-code-input");
    const verify = button(
      "Verify code & enter",
      () => undefined,
      "button primary full",
      {
        type: "submit",
        disabled: true,
      },
    );
    code.addEventListener("input", () => {
      const value = emailCode(code.value);
      if (value) code.value = value;
      setButtonDisabled(verify, verifying || sending || !value);
    });
    function explain(error?: AccountError, requested = false) {
      heading.textContent = error
        ? "Email delivery needs attention"
        : requested
          ? "Check your email"
          : "Enter your email code";
      description.textContent = error
        ? "We couldn’t request a new code. You can still enter a valid code from an earlier email."
        : requested
          ? "Check your Gmail inbox and Spam for a verification code. Already verified? Sign in instead. Existing accounts may receive no new code."
          : "Enter your latest email code, or request a new one. Already verified? Sign in with your password.";
      message.textContent = error?.message ?? "";
      status.textContent = "";
    }
    explain(undefined, accepted);
    const resend = button(
      "Send a new code",
      async () => {
        sending = true;
        setButtonDisabled(verify, true);
        message.textContent = "";
        status.textContent = "";
        try {
          await resendConfirmation(model.email);
          if (!dialog.open || view !== currentView) return;
          explain(undefined, true);
          status.textContent =
            "A new verification code was requested. Check your inbox and spam folder.";
          code.value = "";
          code.focus();
        } catch (error) {
          if (!dialog.open || view !== currentView) return;
          if (
            error instanceof AccountError &&
            ["delivery", "configuration"].includes(error.kind)
          )
            explain(error);
          message.textContent =
            error instanceof Error ? error.message : "Please try later.";
        } finally {
          sending = false;
          await updateWait();
        }
      },
      "button outline full",
    );
    const verificationForm = h(
      "form",
      {
        onSubmit: async (event: SubmitEvent) => {
          event.preventDefault();
          const value = emailCode(code.value);
          if (verifying || sending || !value) return;
          verifying = true;
          message.textContent = "";
          status.textContent = "Verifying your code…";
          setButtonDisabled(verify, true);
          verify.setAttribute("aria-busy", "true");
          await updateWait();
          try {
            await verifyEmailCode(model.email, value);
            if (!dialog.open || view !== currentView) return;
            const user = currentUser();
            if (!user || user.id === "guest")
              throw new Error("Please sign in to open your verified account.");
            close();
            go(destination || (user.role === "admin" ? "/teacher" : "/"));
            toast("Email verified. Welcome to your science lab!");
            refresh();
          } catch (error) {
            if (!dialog.open || view !== currentView) return;
            status.textContent = "";
            message.textContent =
              error instanceof Error
                ? error.message
                : "The code could not be verified. Try again.";
            code.focus();
          } finally {
            verifying = false;
            verify.removeAttribute("aria-busy");
            if (dialog.open && view === currentView) await updateWait();
          }
        },
      },
      h(
        "div",
        { class: "auth-email", "data-email-status": "pending" },
        h(
          "span",
          { class: "auth-inbox-state" },
          icon("lock", 14),
          "Not verified yet",
        ),
        h("strong", null, model.email),
      ),
      field("Email verification code", code),
      message,
      status,
      h("p", { class: "fine-print" }, "Use the latest code. Never share it."),
      verify,
    );
    const panel = h(
      "div",
      { class: "auth-fields auth-confirmation" },
      h("span", { class: "auth-check", "aria-hidden": true }, "✉"),
      h("p", { class: "eyebrow" }, "YOUR NEXT STEP"),
      heading,
      description,
      verificationForm,
      resend,
      h(
        "details",
        { class: "auth-mail-help" },
        h("summary", null, "No email yet?"),
        h(
          "ul",
          null,
          h(
            "li",
            null,
            "Check that this address matches the Gmail inbox you can open. Use Edit signup details to correct it.",
          ),
          h(
            "li",
            null,
            "Check Spam and search your mail for The Cozy Science Lab.",
          ),
          h(
            "li",
            null,
            "Already registered? Choose Sign in instead and use your website password.",
          ),
          h(
            "li",
            null,
            "After the countdown, request one new code. If nothing arrives, ask your teacher to check email delivery. A request is not proof that a message reached your inbox.",
          ),
        ),
      ),
      h(
        "div",
        { class: "auth-code-actions auth-secondary-actions" },
        button("Sign in instead", () => changeMode(false), "text-button", {
          "aria-label": "Back to sign in",
        }),
        button("Edit signup details", () => changeMode(true), "text-button", {
          "aria-label": "Back to signup details",
        }),
      ),
      guestOption(),
      h("p", { class: "fine-print" }, "Guest practice stays on this device."),
    );
    body.replaceChildren(art(), panel);
    dialog.scrollTop = 0;
    code.focus({ preventScroll: true });
    async function updateWait() {
      const wait = await emailWait(model.email);
      if (!dialog.open || view !== currentView) return;
      setButtonDisabled(resend, sending || verifying || wait > 0);
      setButtonDisabled(verify, sending || verifying || !emailCode(code.value));
      resend.textContent = sending
        ? "Requesting your code…"
        : wait
          ? `Request again in ${wait >= 60 ? `${Math.ceil(wait / 60)}m` : `${wait}s`}`
          : "Send a new code";
    }
    await updateWait();
    if (!dialog.open || view !== currentView) return;
    timer = setInterval(() => {
      void updateWait();
    }, 1000);
  }
  function render() {
    stageTitle("Lab account");
    const currentView = ++view;
    let sending = false;
    clearInterval(timer);
    const username = input(
      "username",
      cloudEnabled
        ? joining
          ? "yourname@gmail.com"
          : "Your account email"
        : "Your scientist name",
      model.email,
      cloudEnabled ? "email" : "text",
    );
    username.autocomplete = cloudEnabled && joining ? "email" : "username";
    username.addEventListener("blur", () => {
      if (cloudEnabled) {
        username.value = username.value.trim().toLowerCase();
        model.email = username.value;
      }
    });
    username.addEventListener("input", () => {
      model.email = username.value;
    });
    const password = input(
      "password",
      joining ? "At least 8 characters" : "Your password",
      "",
      "password",
    );
    password.autocomplete = joining ? "new-password" : "current-password";
    password.maxLength = 128;
    if (joining) password.minLength = 8;
    password.setAttribute("aria-label", "Password");
    const caps = h("small", { class: "auth-keyboard-hint", role: "status" });
    password.addEventListener("keyup", (event) => {
      caps.textContent = event.getModifierState("CapsLock")
        ? "Caps Lock is on."
        : "";
    });
    const lengthHint = h("small", {
      class: "auth-length-hint",
      role: "status",
    });
    if (joining)
      password.addEventListener("input", () => {
        lengthHint.textContent =
          password.value.length < 8
            ? `${8 - password.value.length} more characters to reach the minimum.`
            : "8+ characters · ready to create your account";
        lengthHint.classList.toggle("ready", password.value.length >= 8);
      });
    const show = button(
      "Show",
      () => {
        const reveal = password.type === "password";
        password.type = reveal ? "text" : "password";
        show.replaceChildren(
          h("span", { class: "swap-label" }, reveal ? "Hide" : "Show"),
        );
        show.setAttribute(
          "aria-label",
          reveal ? "Hide password" : "Show password",
        );
        show.setAttribute("aria-pressed", String(reveal));
      },
      "password-visibility",
      { "aria-label": "Show password", "aria-pressed": false },
    );
    const name = input("name", "What should we call you?", model.name);
    const section = sectionSelect(model.section);
    name.maxLength = 40;
    name.addEventListener("input", () => {
      model.name = name.value;
    });
    section.addEventListener("change", () => {
      model.section = section.value;
    });
    const grade = h(
      "select",
      { name: "grade", "aria-label": "Grade" },
      ...[7, 8, 9, 10].map((g) =>
        h(
          "option",
          { value: g, selected: String(g) === model.grade },
          `Grade ${g}`,
        ),
      ),
    );
    grade.addEventListener("change", () => {
      model.grade = grade.value;
    });
    const terms = h("input", {
      type: "checkbox",
      name: "terms",
      required: joining,
      checked: model.termsAccepted,
      "aria-label": "I agree to the Terms and Conditions and Privacy Notice",
    });
    terms.addEventListener("change", () => {
      model.termsAccepted = terms.checked;
      void updateSubmit();
    });
    const error = h("p", { class: "form-error", role: "alert" });
    const recovery = h("div", { class: "auth-recovery" });
    const emailStatus = h("p", { class: "auth-email-wait", role: "status" });
    const confirmationOptions = button(
      "Already signed up? Enter or resend a code",
      () => {
        const email = registrationEmail(username.value);
        if (!email || sending) return;
        model.email = email;
        return confirmation();
      },
      "text-button full",
    );
    confirmationOptions.hidden = true;
    const submit = button(
      joining ? "Make my little lab" : "Welcome back",
      () => undefined,
      "button primary full",
      { type: "submit" },
    );
    const form = h(
      "form",
      {
        class: joining ? "join-form" : "signin-form",
        onSubmit: async (event: SubmitEvent) => {
          event.preventDefault();
          if (submit.disabled) return;
          if (joining && !terms.checked) {
            error.textContent =
              "Please read and accept the Terms & Conditions before creating your account.";
            return;
          }
          sending = true;
          submit.disabled = true;
          submit.setAttribute("aria-busy", "true");
          submit.textContent = joining
            ? "Creating your lab…"
            : "Signing you in…";
          form.setAttribute("aria-busy", "true");
          error.textContent = "";
          recovery.replaceChildren();
          model = {
            email: username.value,
            name: name.value,
            section: section.value,
            grade: grade.value,
            termsAccepted: terms.checked,
          };
          const requestedDestination = entryDestination("");
          try {
            if (joining) {
              const signedIn = await register({
                username: username.value,
                password: password.value,
                name: name.value,
                grade: Number(grade.value),
                section: section.value,
                termsAccepted: terms.checked,
              });
              if (!dialog.open || view !== currentView) return;
              if (!signedIn) {
                await confirmation(true);
                return;
              }
            } else await login(username.value, password.value);
            if (!dialog.open || view !== currentView) return;
            const signedInUser = currentUser();
            if (!signedInUser || signedInUser.id === "guest")
              throw new Error(
                "Your account could not be opened. Please sign in again.",
              );
            close();
            go(
              requestedDestination ||
                (signedInUser.role === "admin"
                  ? cloudEnabled
                    ? "/teacher"
                    : "/admin"
                  : "/"),
            );
            refresh();
          } catch (value) {
            if (!dialog.open || view !== currentView) return;
            if (
              cloudEnabled &&
              joining &&
              value instanceof AccountError &&
              value.kind === "delivery"
            ) {
              signupDeliveryFailure(value);
              return;
            }
            const mapped =
              value instanceof Error ? value : new Error("Please try again.");
            error.textContent = mapped.message;
            if (
              cloudEnabled &&
              value instanceof AccountError &&
              ["rate", "configuration", "confirm"].includes(value.kind)
            ) {
              if (!joining)
                recovery.append(
                  button(
                    "I already have an account",
                    () => changeMode(false),
                    "text-button full",
                  ),
                );
              if (value.kind === "confirm")
                recovery.append(
                  button(
                    "Enter email code",
                    () => confirmation(),
                    "text-button full",
                  ),
                );
            }
          } finally {
            sending = false;
            submit.removeAttribute("aria-busy");
            form.removeAttribute("aria-busy");
            await updateSubmit();
          }
        },
      },
      joining ? field("Your name", name) : null,
      field(cloudEnabled ? "Email" : "Username", username),
      joining && cloudEnabled
        ? h(
            "p",
            { class: "auth-inbox-hint" },
            "Use an existing Gmail inbox you can open. We’ll send its verification code there.",
          )
        : null,
      field("Password", h("span", { class: "password-field" }, password, show)),
      caps,
      joining
        ? lengthHint
        : cloudEnabled
          ? button(
              "Forgot your password?",
              resetPanel,
              "text-button auth-forgot",
            )
          : null,
      joining
        ? h(
            "div",
            { class: "form-row" },
            field("Grade", grade),
            field("Section (optional)", section),
          )
        : null,
      error,
      recovery,
      emailStatus,
      joining
        ? h(
            "div",
            { class: "terms-agreement" },
            h(
              "label",
              { class: "terms-check" },
              terms,
              h(
                "span",
                null,
                "I have read and agree to the Terms & Conditions and Privacy Notice.",
              ),
            ),
            button("Read Terms & Conditions", termsModal, "text-button"),
          )
        : null,
      submit,
      joining && cloudEnabled
        ? h(
            "div",
            { class: "auth-secondary-actions" },
            button("Sign in instead", () => changeMode(false), "text-button", {
              "aria-label": "I already have an account",
            }),
            confirmationOptions,
          )
        : null,
    );
    const content: HTMLElement = h(
      "section",
      { class: "auth-fields" },
      h("h3", null, joining ? "Create account" : "Sign in"),
      h(
        "div",
        { class: "segmented" },
        button("Sign in", () => changeMode(false), joining ? "" : "selected", {
          "aria-pressed": !joining,
        }),
        button(
          "Join the lab",
          () => changeMode(true),
          joining ? "selected" : "",
          { "aria-pressed": joining },
        ),
      ),
      form,
      h(
        "p",
        { class: "fine-print" },
        cloudEnabled
          ? "Your profile and completed discoveries are saved to your account. Teachers can review your name, grade, section and quiz answers. Notebook pages stay on this device."
          : "Your practice account and discoveries stay in this browser.",
      ),
      !joining && !cloudEnabled
        ? h(
            "div",
            { class: "dev-hint" },
            icon("flask", 16),
            h(
              "span",
              null,
              "Demo admin: ",
              h("strong", null, "admin / admin123"),
            ),
            button(
              icon("close", 18),
              () => content.querySelector(".dev-hint")?.remove(),
              "text-button",
              { "aria-label": "Dismiss demo credential hint" },
            ),
          )
        : null,
    );
    body.replaceChildren(art(), content);
    const heading = content.querySelector("h3")!;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    dialog.scrollTop = 0;
    async function updateSubmit() {
      const wait =
        cloudEnabled && joining ? await emailWait(username.value) : 0;
      if (!dialog.open || view !== currentView) return;
      setButtonDisabled(
        submit,
        sending || wait > 0 || (joining && !terms.checked),
      );
      submit.textContent = sending
        ? joining
          ? "Creating your lab…"
          : "Signing you in…"
        : wait
          ? `Try again in ${wait}s`
          : joining
            ? "Make my little lab"
            : "Welcome back";
      emailStatus.textContent = wait
        ? "One account email at a time. You can still sign in to an existing verified account or enter an email code."
        : "";
      confirmationOptions.hidden =
        sending || !registrationEmail(username.value);
    }
    void updateSubmit();
    if (cloudEnabled && joining) {
      username.addEventListener("input", () => {
        void updateSubmit();
      });
      timer = setInterval(() => {
        void updateSubmit();
      }, 1000);
    }
  }
  if (recoverFirst) resetPanel();
  else render();
}
export function passwordRecoveryModal() {
  if (!passwordRecoveryActive() || document.querySelector(".recovery-dialog"))
    return;
  document
    .querySelectorAll<HTMLDialogElement>(".auth-dialog[open]")
    .forEach((dialog) => dialog.close());
  const password = input(
    "recovery-password",
    "Choose a new password",
    "",
    "password",
  );
  password.autocomplete = "new-password";
  password.minLength = 8;
  password.maxLength = 128;
  password.setAttribute("aria-label", "New password");
  const repeat = input("repeat-password", "Enter it once more", "", "password");
  repeat.autocomplete = "new-password";
  repeat.minLength = 8;
  repeat.maxLength = 128;
  repeat.setAttribute("aria-label", "Repeat new password");
  const error = h("p", { class: "form-error", role: "alert" });
  const submit = button(
    "Save new password",
    () => undefined,
    "button primary full",
    { type: "submit" },
  );
  const status = h("p", { class: "recovery-password-hint", role: "status" });
  const visiblePassword = (control: HTMLInputElement, label: string) => {
    const toggle = button(
      "Show",
      () => {
        const reveal = control.type === "password";
        control.type = reveal ? "text" : "password";
        toggle.textContent = reveal ? "Hide" : "Show";
        toggle.setAttribute(
          "aria-label",
          `${reveal ? "Hide" : "Show"} ${label}`,
        );
        toggle.setAttribute("aria-pressed", String(reveal));
      },
      "password-visibility",
      { "aria-label": `Show ${label}`, "aria-pressed": false },
    );
    return h("span", { class: "password-field" }, control, toggle);
  };
  password.addEventListener("input", () => {
    status.textContent =
      password.value.length < 8
        ? `Use at least 8 characters. ${8 - password.value.length} more to go.`
        : "8+ characters · repeat your new password below.";
  });
  const content = h("div", { class: "recovery-content" });
  const { dialog } = modal("A fresh start for your account", [content]);
  content.append(
    h(
      "span",
      { class: "recovery-verified" },
      icon("check", 17),
      "Reset link verified",
    ),
    h(
      "p",
      { class: "muted" },
      "Your reset link is verified. Choose a new, unique password for your scientist account.",
    ),
    h(
      "form",
      {
        class: "recovery-password-form",
        onSubmit: async (event: SubmitEvent) => {
          event.preventDefault();
          if (submit.disabled) return;
          submit.disabled = true;
          submit.setAttribute("aria-busy", "true");
          submit.textContent = "Saving your new password…";
          error.textContent = "";
          try {
            if (password.value !== repeat.value)
              throw new Error("The two passwords need to match.");
            await finishPasswordRecovery(password.value);
            password.value = "";
            repeat.value = "";
            content.replaceChildren(
              h(
                "section",
                { class: "recovery-success", role: "status" },
                icon("check", 30),
                h("h3", { tabindex: -1 }, "Your password is updated"),
                h(
                  "p",
                  null,
                  "Your new password is saved. Continue to the lab to open your account.",
                ),
              ),
              h(
                "a",
                {
                  href: import.meta.env.BASE_URL,
                  class: "button primary full",
                },
                "Continue to the lab",
              ),
            );
            content.querySelector<HTMLElement>("h3")?.focus();
          } catch (value) {
            error.textContent =
              value instanceof Error ? value.message : "Please try again.";
          } finally {
            submit.disabled = false;
            submit.removeAttribute("aria-busy");
            submit.textContent = "Save new password";
          }
        },
      },
      field("New password", visiblePassword(password, "new password")),
      status,
      field(
        "Repeat new password",
        visiblePassword(repeat, "repeated password"),
      ),
      error,
      submit,
    ),
  );
  dialog.classList.add("recovery-dialog");
  dialog.addEventListener("close", () => {
    dismissPasswordRecovery();
    if (new URLSearchParams(location.search).get("flow") === "recovery")
      history.replaceState(null, "", `${location.pathname}${location.hash}`);
  });
}
