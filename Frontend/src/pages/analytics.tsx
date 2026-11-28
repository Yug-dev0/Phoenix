import React from "react";
import Head from "next/head";
import AppNavbar from "@/components/AppNavbar";
import SchedulerDashboard from "@/components/SchedulerDashboard";

export default function SchedulerAnalytics() {
  return (
    <>
      <Head>
        <title>Scheduler Analytics — The Phoenix</title>
        <meta
          name="description"
          content="Review timetable analytics, faculty workload distribution, and schedule optimization."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-[#0B0F17] text-slate-100 antialiased relative overflow-x-hidden font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
        <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[480px] bg-gradient-to-b from-indigo-500/15 via-violet-500/5 to-transparent blur-3xl z-0" />
        <div className="pointer-events-none fixed -top-24 right-10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl z-0" />

        <AppNavbar />

        <div className="relative z-10 pt-28 pb-20">
          <SchedulerDashboard />
        </div>
      </div>
    </>
  );
}
