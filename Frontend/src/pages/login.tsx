import React from "react";
import Head from "next/head";
import LoginSignupForm from "@/components/loginPage";

const LoginPage: React.FC = () => {
  return (
    <>
      <Head>
        <title>Sign In — The Phoenix</title>
        <meta
          name="description"
          content="Enter your institutional credentials to access your Phoenix schedule workspace."
        />
      </Head>
      <LoginSignupForm />
    </>
  );
};

export default LoginPage;
