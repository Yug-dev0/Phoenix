import React, { useState } from "react";
import Link from "next/link";
import Head from "next/head";

const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <Head>
        <title>Reset Password — The Phoenix</title>
      </Head>
      <div className="bg-surface font-body-md text-on-surface antialiased relative min-h-screen flex flex-col justify-between selection:bg-primary-container selection:text-on-primary-container">
        <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(128,131,255,0.18),rgba(15,19,29,0))]" />

        <header className="fixed top-0 left-0 right-0 z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="h-16 w-full px-gutter lg:px-margin flex items-center justify-between max-w-6xl mx-auto">
            <Link className="flex items-center gap-space-sm group focus:outline-none" href="/">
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
                href="/login"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                <span>Back to sign in</span>
              </Link>
            </nav>
          </div>
        </header>

        <main className="relative z-10 w-full pt-16 flex-1 flex items-center justify-center px-gutter-mobile md:px-gutter py-space-xl">
          <div className="w-full max-w-[440px] rounded-2xl bg-surface-container/70 backdrop-blur-xl border border-outline-variant/30 p-8 sm:p-10 shadow-2xl">
            <div className="text-center mb-8">
              <h1 className="font-headline-md text-headline-md text-on-surface tracking-tight font-semibold">
                Reset your password
              </h1>
              <p className="font-body-md text-body-sm text-on-surface-variant mt-2">
                Enter your institutional email to receive recovery instructions.
              </p>
            </div>

            {submitted ? (
              <div className="text-center p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-body-sm leading-relaxed">
                <span className="material-symbols-outlined text-[24px] text-emerald-400 mb-2 block">
                  check_circle
                </span>
                If an account with <span className="font-medium text-white">{email}</span> exists, a
                password reset link has been sent.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="email"
                    className="font-body-sm text-body-sm text-on-surface-variant font-medium"
                  >
                    Institutional email
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@university.edu"
                    required
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-on-surface placeholder:text-outline-variant font-body-md text-body-md focus:outline-none focus:border-[#c0c1ff] transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-2 w-full h-11 rounded-lg bg-primary-container hover:bg-tertiary-container text-on-primary-container font-body-md text-body-md font-medium transition-colors"
                >
                  Send reset link
                </button>
              </form>
            )}

            <div className="mt-6 pt-5 border-t border-outline-variant/20 text-center font-body-sm text-body-sm text-on-surface-variant">
              Remembered your credentials?{" "}
              <Link className="text-[#c0c1ff] hover:underline font-medium ml-1" href="/login">
                Return to sign in
              </Link>
            </div>
          </div>
        </main>

        <footer className="relative z-10 w-full bg-surface-container-lowest/60 backdrop-blur-md py-space-md">
          <div className="w-full max-w-6xl mx-auto px-gutter lg:px-margin flex items-center justify-between font-body-sm text-body-sm text-outline">
            <span>© 2026 The Phoenix</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
              Encrypted recovery
            </span>
          </div>
        </footer>
      </div>
    </>
  );
};

export default ForgotPasswordPage;
