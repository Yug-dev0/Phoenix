import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/context/AuthContext";
import { handleRegister } from "@/handlers/handleRegister";
import { handleLogin } from "@/handlers/handleLogin";
import { useToast } from "@/components/ui/use-toast";

const LoginSignupForm: React.FC = () => {
  const router = useRouter();
  const { toast } = useToast();
  const { setIsLoggedIn } = useAuth();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);

  const onLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setIsSubmitting(true);
    try {
      await handleLogin(e, setIsLoggedIn, router);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onRegisterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setIsSubmitting(true);
    try {
      await handleRegister(e, setIsLoggedIn, router);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOAuthNotice = (provider: string) => {
    toast({
      title: `${provider} authentication`,
      description: `Institutional ${provider} sign-in is configured per campus tenant. Please use your institutional email below or register a workspace account.`,
    });
  };

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased relative min-h-screen flex flex-col justify-between selection:bg-primary-container selection:text-on-primary-container">
      {/* Ambient Radial Glow */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(128,131,255,0.18),rgba(15,19,29,0))]" />

      {/* Top Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-16 w-full px-gutter lg:px-margin flex items-center justify-between max-w-6xl mx-auto">
          <Link
            className="flex items-center gap-space-sm group focus:outline-none"
            data-path="landing-overview"
            href="/"
          >
            <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center transition-colors group-hover:bg-surface-bright">
              <span className="material-symbols-outlined text-[#c0c1ff] text-[20px]">
                local_fire_department
              </span>
            </div>
            <span className="font-headline-sm text-[17px] tracking-tight text-on-surface font-semibold">
              The Phoenix
            </span>
          </Link>

          <nav className="flex items-center">
            <Link
              className="font-body-md text-body-sm text-on-surface-variant hover:text-on-surface transition-colors flex items-center gap-1.5"
              data-path="landing-overview"
              href="/"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Back to home</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Auth Card */}
      <main className="relative z-10 w-full pt-16 flex-1 flex flex-col items-center justify-center px-gutter-mobile md:px-gutter py-space-xl">
        <div className="flex flex-col w-full items-center justify-center my-auto py-8">
          <div className="w-full max-w-[440px] relative z-10">
            <div className="relative rounded-2xl bg-surface-container/70 backdrop-blur-xl border border-outline-variant/30 p-8 sm:p-10 shadow-2xl">
              <div className="flex flex-col items-center text-center mb-8">
                <h1 className="font-headline-md text-headline-md text-on-surface tracking-tight font-semibold">
                  {isRegisterMode ? "Request a Phoenix account" : "Sign in to The Phoenix"}
                </h1>
                <p className="font-body-md text-body-sm text-on-surface-variant mt-2 max-w-xs">
                  {isRegisterMode
                    ? "Create your institutional workspace credentials to start scheduling."
                    : "Enter your institutional credentials to access your schedule workspace."}
                </p>
              </div>

              {!isRegisterMode && (
                <>
                  {/* SSO & Social Buttons */}
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => handleOAuthNotice("Single Sign-On (SSO)")}
                      className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-surface-container-highest hover:bg-surface-bright text-on-surface font-body-md text-body-md font-medium transition-colors border border-outline-variant/30"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[#c0c1ff] text-[20px]">
                        account_balance
                      </span>
                      <span>Continue with Single Sign-On (SSO)</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => handleOAuthNotice("Google")}
                        className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container-high text-on-surface text-body-sm font-medium transition-colors border border-outline-variant/20"
                        type="button"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            fill="#4285F4"
                          />
                          <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                          />
                          <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                            fill="#FBBC05"
                          />
                          <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                            fill="#EA4335"
                          />
                        </svg>
                        <span>Google</span>
                      </button>

                      <button
                        onClick={() => handleOAuthNotice("Microsoft")}
                        className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container-high text-on-surface text-body-sm font-medium transition-colors border border-outline-variant/20"
                        type="button"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M1 1h10v10H1z" fill="#F25022" />
                          <path d="M1 13h10v10H1z" fill="#00A4EF" />
                          <path d="M13 1h10v10H13z" fill="#7FBA00" />
                          <path d="M13 13h10v10H13z" fill="#FFB900" />
                        </svg>
                        <span>Microsoft</span>
                      </button>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="relative my-6 text-center">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full h-px bg-outline-variant/20" />
                    </div>
                    <span className="relative px-3 bg-surface-container text-body-sm text-on-surface-variant">
                      or with email
                    </span>
                  </div>
                </>
              )}

              {/* Forms */}
              {!isRegisterMode ? (
                <form className="flex flex-col gap-4" id="loginForm" onSubmit={onLoginSubmit}>
                  <div className="flex flex-col gap-1.5">
                    <label
                      className="font-body-sm text-body-sm text-on-surface-variant font-medium"
                      htmlFor="institutional-email"
                    >
                      Institutional email
                    </label>
                    <input
                      className="w-full h-11 px-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-on-surface placeholder:text-outline-variant font-body-md text-body-md focus:outline-none focus:border-[#c0c1ff] transition-colors"
                      id="institutional-email"
                      name="email"
                      placeholder="name@university.edu"
                      required
                      type="email"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        className="font-body-sm text-body-sm text-on-surface-variant font-medium"
                        htmlFor="workstation-password"
                      >
                        Password
                      </label>
                      <Link
                        className="font-body-sm text-body-sm text-tertiary hover:text-[#c0c1ff] transition-colors"
                        href="/forgot-password"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative flex items-center">
                      <input
                        className="w-full h-11 pl-3.5 pr-10 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-on-surface placeholder:text-outline-variant font-body-md text-body-md focus:outline-none focus:border-[#c0c1ff] transition-colors"
                        id="workstation-password"
                        name="password"
                        placeholder="••••••••••••"
                        required
                        type={showPassword ? "text" : "password"}
                      />
                      <button
                        aria-label="Toggle password visibility"
                        className="absolute right-3 text-outline hover:text-on-surface transition-colors focus:outline-none"
                        id="togglePassword"
                        onClick={() => setShowPassword((prev) => !prev)}
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]" id="passwordIcon">
                          {showPassword ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        checked={keepSignedIn}
                        onChange={(e) => setKeepSignedIn(e.target.checked)}
                        className="w-4 h-4 rounded bg-surface-container-lowest accent-[#c0c1ff] cursor-pointer"
                        id="rememberDevice"
                        type="checkbox"
                      />
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Keep me signed in
                      </span>
                    </label>
                  </div>

                  <button
                    className="relative mt-2 w-full h-11 rounded-lg bg-primary-container hover:bg-tertiary-container text-on-primary-container font-body-md text-body-md font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                    disabled={isSubmitting}
                    id="signInBtn"
                    type="submit"
                  >
                    <span id="btnText">{isSubmitting ? "Signing in..." : "Sign in"}</span>
                    {isSubmitting && (
                      <div
                        className="w-4 h-4 rounded-full border-2 border-on-primary-container border-t-transparent animate-spin"
                        id="btnSpinner"
                      />
                    )}
                  </button>
                </form>
              ) : (
                <form className="flex flex-col gap-4" id="registerForm" onSubmit={onRegisterSubmit}>
                  <div className="flex flex-col gap-1.5">
                    <label
                      className="font-body-sm text-body-sm text-on-surface-variant font-medium"
                      htmlFor="register-username"
                    >
                      Username
                    </label>
                    <input
                      className="w-full h-11 px-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-on-surface placeholder:text-outline-variant font-body-md text-body-md focus:outline-none focus:border-[#c0c1ff] transition-colors"
                      id="register-username"
                      name="username"
                      placeholder="registrar_admin"
                      required
                      type="text"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      className="font-body-sm text-body-sm text-on-surface-variant font-medium"
                      htmlFor="register-email"
                    >
                      Institutional email
                    </label>
                    <input
                      className="w-full h-11 px-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-on-surface placeholder:text-outline-variant font-body-md text-body-md focus:outline-none focus:border-[#c0c1ff] transition-colors"
                      id="register-email"
                      name="email"
                      placeholder="name@university.edu"
                      required
                      type="email"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      className="font-body-sm text-body-sm text-on-surface-variant font-medium"
                      htmlFor="register-password"
                    >
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <input
                        className="w-full h-11 pl-3.5 pr-10 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-on-surface placeholder:text-outline-variant font-body-md text-body-md focus:outline-none focus:border-[#c0c1ff] transition-colors"
                        id="register-password"
                        name="password"
                        placeholder="Create a password (min. 6 chars)"
                        required
                        type={showPassword ? "text" : "password"}
                      />
                      <button
                        aria-label="Toggle password visibility"
                        className="absolute right-3 text-outline hover:text-on-surface transition-colors focus:outline-none"
                        onClick={() => setShowPassword((prev) => !prev)}
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {showPassword ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <button
                    className="relative mt-2 w-full h-11 rounded-lg bg-primary-container hover:bg-tertiary-container text-on-primary-container font-body-md text-body-md font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                    disabled={isSubmitting}
                    type="submit"
                  >
                    <span>{isSubmitting ? "Creating account..." : "Create account"}</span>
                    {isSubmitting && (
                      <div className="w-4 h-4 rounded-full border-2 border-on-primary-container border-t-transparent animate-spin" />
                    )}
                  </button>
                </form>
              )}

              <div className="mt-6 pt-5 border-t border-outline-variant/20 text-center font-body-sm text-body-sm text-on-surface-variant">
                {isRegisterMode ? (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => setIsRegisterMode(false)}
                      className="text-[#c0c1ff] hover:underline font-medium transition-colors ml-1"
                    >
                      Sign in
                    </button>
                  </>
                ) : (
                  <>
                    Don&apos;t have access?{" "}
                    <button
                      type="button"
                      onClick={() => setIsRegisterMode(true)}
                      className="text-[#c0c1ff] hover:underline font-medium transition-colors ml-1"
                    >
                      Request an account
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-3 text-body-sm text-outline font-normal text-center">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px]">lock</span> FERPA &amp; GDPR
                compliant
              </span>
              <span>•</span>
              <span>Encrypted connection</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full bg-surface-container-lowest/60 backdrop-blur-md shadow-[0_-1px_8px_rgba(0,0,0,0.04)] py-space-md">
        <div className="w-full max-w-6xl mx-auto px-gutter lg:px-margin flex flex-col sm:flex-row items-center justify-between gap-4 font-body-sm text-body-sm text-outline">
          <div className="flex items-center gap-2">
            <span>© 2026 The Phoenix</span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
              All systems operational
            </span>
          </div>
          <div className="flex items-center gap-5">
            <Link className="hover:text-on-surface transition-colors" data-path="security-encryption" href="/#features">
              Security
            </Link>
            <Link className="hover:text-on-surface transition-colors" data-path="privacy-policy" href="/#metrics">
              Privacy Policy
            </Link>
            <Link className="hover:text-on-surface transition-colors" data-path="documentation" href="/create">
              Documentation
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LoginSignupForm;
