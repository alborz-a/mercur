import { Children, ReactNode, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import i18n from "i18next";
import { Alert, Button, Heading, Input, Text } from "@medusajs/ui";
import { useForm } from "react-hook-form";
import { Trans, useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import * as z from "zod";

import { WidgetZone } from "@mercurjs/dashboard-shared";
import { Form } from "@components/common/form";
import AvatarBox from "@components/common/logo-box/avatar-box";
import { PhoneAuthForm } from "@components/common/phone-auth-form/phone-auth-form";
import { AuthLayout } from "@components/layout/auth-layout";
import { useSignInWithEmailPass } from "@hooks/api";
import { isFetchError } from "@lib/is-fetch-error";
import config from "virtual:mercur/config";

// Map raw backend auth strings (from @medusajs/auth-emailpass, which arrive with
// no i18n key) to translation keys so the login form shows localized errors
// instead of the verbatim English server text. Replaces the host-side DOM
// text-swap overlay.
const AUTH_ERROR_I18N: Record<string, string> = {
  "Invalid email or password": "login.errors.invalidCredentials",
  "Identity with email already exists": "login.errors.identityExists",
};

const LoginSchema = z.object({
  email: z
    .string()
    .min(1, { message: i18n.t("login.validation.emailRequired") })
    .email({ message: i18n.t("login.validation.emailInvalid") }),
  password: z
    .string()
    .min(1, { message: i18n.t("login.validation.passwordRequired") }),
});

const LoginLogo = () => {
  return (
    <WidgetZone id="login.logo">
      <AvatarBox />
    </WidgetZone>
  );
};

const LoginHeader = () => {
  const { t } = useTranslation();

  return (
    <div className="mb-6 flex flex-col">
      <Heading>{t("login.title", { name: config.name ?? "darkhast.ir" })}</Heading>
      <Text size="small" className="text-ui-fg-subtle">
        {t("login.hint")}
      </Text>
    </div>
  );
};

const LoginForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const reason = searchParams.get("reason") || "";
  const reasonMessage =
    reason && reason.toLowerCase() === "unauthorized"
      ? t("login.sessionExpired")
      : reason;

  const form = useForm<z.infer<typeof LoginSchema>>({
    resolver: zodResolver(LoginSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutateAsync, isPending } = useSignInWithEmailPass();
  // The redirect is deferred, so `isPending` goes false while the page is still
  // here; without this the button is live again and re-submits.
  const [isRedirecting, setIsRedirecting] = useState(false);

  const translateAuthError = (message?: string) => {
    const key = message ? AUTH_ERROR_I18N[message.trim()] : undefined;
    return key ? t(key) : message;
  };

  const handleSubmit = form.handleSubmit(async ({ email, password }) => {
    await mutateAsync(
      {
        email,
        password,
      },
      {
        onError: (error) => {
          if (isFetchError(error)) {
            if (error.status === 401) {
              form.setError("email", {
                type: "manual",
                message: translateAuthError(error.message),
              });

              return;
            }
          }

          form.setError("root.serverError", {
            type: "manual",
            message: translateAuthError(error.message),
          });
        },
        onSuccess: () => {
          const email = form.getValues("email");
          setIsRedirecting(true);
          sessionStorage.setItem("mercur_onboarding_email", email);
          setTimeout(() => {
            navigate("/store-select", {
              replace: true,
              state: { email },
            });
          }, 1000);
        },
      },
    );
  });

  const serverError =
    form.formState.errors?.root?.serverError?.message || reasonMessage;

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex w-full flex-col gap-y-6">
        <div className="flex flex-col gap-y-4">
          <Form.Field
            control={form.control}
            name="email"
            render={({ field }) => (
              <Form.Item>
                <Form.Label>{t("fields.email")}</Form.Label>
                <Form.Control>
                  <Input autoComplete="email" {...field} />
                </Form.Control>
                <Form.ErrorMessage />
              </Form.Item>
            )}
          />
          <Form.Field
            control={form.control}
            name="password"
            render={({ field }) => (
              <Form.Item>
                <Form.Label>{t("fields.password")}</Form.Label>
                <Form.Control>
                  <Input
                    type="password"
                    autoComplete="current-password"
                    {...field}
                  />
                </Form.Control>
                <Form.ErrorMessage />
              </Form.Item>
            )}
          />
          {serverError && (
            <Alert
              className="bg-ui-bg-base items-center p-2"
              dismissible
              variant="error"
            >
              {serverError}
            </Alert>
          )}
        </div>
        <Button
          className="w-full"
          type="submit"
          isLoading={isPending || isRedirecting}
        >
          {t("login.submit")}
        </Button>
      </form>
    </Form>
  );
};

const LoginFooter = () => {
  const { t } = useTranslation();
  return (
    // DFACTORIES: phone-OTP login has no password, so no forgot-password link.
    // Registration stays config-driven (upstream's seller_registration feature
    // flag defaults to false, which would hide the public register link).
    <div className="mt-auto flex flex-col gap-y-2 md:mt-8">
      {config.enableSellerRegistration !== false && (
        <span className="text-ui-fg-muted txt-small">
          <Trans
            t={t}
            i18nKey="login.notSellerYet"
            components={[
              <Link
                key="register-link"
                to="/register"
                className="text-ui-fg-interactive transition-fg hover:text-ui-fg-interactive-hover focus-visible:text-ui-fg-interactive-hover font-medium outline-hidden"
              />,
            ]}
          />
        </span>
      )}
    </div>
  );
};

const AuthMethods = ({
  method,
  onChange,
}: {
  method: "email" | "phone"
  onChange: (method: "email" | "phone") => void
}) => {
  const { t } = useTranslation()

  return (
    <div className="mb-6 grid grid-cols-2 gap-2">
      {(["email", "phone"] as const).map((m) => (
        <Button
          key={m}
          type="button"
          variant={m === method ? "primary" : "secondary"}
          aria-pressed={m === method}
          onClick={() => onChange(m)}
          data-testid={`auth-method-${m}`}
        >
          {t(`login.method.${m}`)}
        </Button>
      ))}
    </div>
  )
}

const LoginContent = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [method, setMethod] = useState<"email" | "phone">("email");

  return (
    <div className="mt-6">
      <LoginHeader />
      <AuthMethods method={method} onChange={setMethod} />
      {method === "phone" ? (
        <PhoneAuthForm
          mode="login"
          submitLabel={t("login.submit")}
          onVerified={(phone) => {
            setTimeout(() => {
              navigate("/store-select", { replace: true, state: { phone } });
            }, 800);
          }}
        />
      ) : (
        <>
          <LoginForm />
          <span className="text-ui-fg-muted txt-small mt-4 block">
            <Trans
              t={t}
              i18nKey="login.forgotPassword"
              components={[
                <Link
                  key="reset-password-link"
                  to="/reset-password"
                  className="text-ui-fg-interactive transition-fg hover:text-ui-fg-interactive-hover font-medium outline-hidden"
                />,
              ]}
            />
          </span>
        </>
      )}
    </div>
  );
};

const Root = ({ children }: { children?: ReactNode }) => {
  return (
    <AuthLayout>
      {Children.count(children) > 0 ? (
        children
      ) : (
        <>
          <LoginLogo />
          <WidgetZone id="login.before" />
          <LoginContent />
          <WidgetZone id="login.after" />
          <LoginFooter />
        </>
      )}
    </AuthLayout>
  );
};

export const LoginPage = Object.assign(Root, {
  Logo: LoginLogo,
  Header: LoginHeader,
  Form: LoginForm,
  Footer: LoginFooter,
});
