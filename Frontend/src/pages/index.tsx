import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/context/AuthContext";

type SlotItem =
  | {
      free: true;
    }
  | {
      free?: false;
      subject: string;
      teacher: string;
      room: string;
      cardClass: string;
      roomClass: string;
      titleClass: string;
    };

type SchedulePreset = {
  label: string;
  windowTitle: string;
  metaPrimary: string;
  metaSecondary: string;
  rows: {
    time: string;
    slots: SlotItem[];
  }[];
};

const SCHEDULE_PRESETS: Record<"cs" | "mech" | "faculty", SchedulePreset> = {
  cs: {
    label: "CS - Year 3",
    windowTitle: "Weekly Schedule — Computer Science (Year 3)",
    metaPrimary: "Semester 1 • 30 Credits",
    metaSecondary: "Faculty Workload: Balanced",
    rows: [
      {
        time: "09:00 – 10:00",
        slots: [
          {
            subject: "Algorithms",
            teacher: "Dr. Smith",
            room: "Lab 201",
            cardClass: "bg-indigo-950/40 border-indigo-500/30 hover:border-indigo-400",
            titleClass: "text-indigo-200",
            roomClass: "text-indigo-400/80",
          },
          {
            subject: "Data Structures",
            teacher: "Prof. Miller",
            room: "Hall B",
            cardClass: "bg-violet-950/40 border-violet-500/30 hover:border-violet-400",
            titleClass: "text-violet-200",
            roomClass: "text-violet-400/80",
          },
          {
            subject: "Machine Learning",
            teacher: "Dr. Adams",
            room: "Room 304",
            cardClass: "bg-purple-950/40 border-purple-500/30 hover:border-purple-400",
            titleClass: "text-purple-200",
            roomClass: "text-purple-400/80",
          },
          { free: true },
          {
            subject: "Algorithms",
            teacher: "Dr. Smith",
            room: "Lab 201",
            cardClass: "bg-indigo-950/40 border-indigo-500/30 hover:border-indigo-400",
            titleClass: "text-indigo-200",
            roomClass: "text-indigo-400/80",
          },
        ],
      },
      {
        time: "10:00 – 11:00",
        slots: [
          {
            subject: "Database Systems",
            teacher: "Dr. Patel",
            room: "Room 102",
            cardClass: "bg-emerald-950/40 border-emerald-500/30 hover:border-emerald-400",
            titleClass: "text-emerald-200",
            roomClass: "text-emerald-400/80",
          },
          { free: true },
          {
            subject: "Algorithms",
            teacher: "Dr. Smith",
            room: "Lab 201",
            cardClass: "bg-indigo-950/40 border-indigo-500/30 hover:border-indigo-400",
            titleClass: "text-indigo-200",
            roomClass: "text-indigo-400/80",
          },
          {
            subject: "Deep Learning",
            teacher: "Dr. Adams",
            room: "Room 304",
            cardClass: "bg-purple-950/40 border-purple-500/30 hover:border-purple-400",
            titleClass: "text-purple-200",
            roomClass: "text-purple-400/80",
          },
          {
            subject: "Database Systems",
            teacher: "Dr. Patel",
            room: "Room 102",
            cardClass: "bg-emerald-950/40 border-emerald-500/30 hover:border-emerald-400",
            titleClass: "text-emerald-200",
            roomClass: "text-emerald-400/80",
          },
        ],
      },
      {
        time: "11:30 – 12:30",
        slots: [
          { free: true },
          {
            subject: "AI Practical Lab",
            teacher: "Dr. Adams",
            room: "GPU Lab 4",
            cardClass: "bg-fuchsia-950/40 border-fuchsia-500/30 hover:border-fuchsia-400",
            titleClass: "text-fuchsia-200",
            roomClass: "text-fuchsia-400/80",
          },
          { free: true },
          {
            subject: "Data Structures",
            teacher: "Prof. Miller",
            room: "Hall B",
            cardClass: "bg-violet-950/40 border-violet-500/30 hover:border-violet-400",
            titleClass: "text-violet-200",
            roomClass: "text-violet-400/80",
          },
          {
            subject: "Faculty Seminar",
            teacher: "Guest Speaker",
            room: "Auditorium",
            cardClass: "bg-amber-950/40 border-amber-500/30 hover:border-amber-400",
            titleClass: "text-amber-200",
            roomClass: "text-amber-400/80",
          },
        ],
      },
    ],
  },
  mech: {
    label: "Mechanical Eng",
    windowTitle: "Weekly Schedule — Mechanical Engineering (Year 2)",
    metaPrimary: "Semester 2 • 28 Credits",
    metaSecondary: "Workshop Labs: Reserved",
    rows: [
      {
        time: "09:00 – 10:00",
        slots: [
          {
            subject: "Thermodynamics",
            teacher: "Dr. Carter",
            room: "Hall A",
            cardClass: "bg-indigo-950/40 border-indigo-500/30 hover:border-indigo-400",
            titleClass: "text-indigo-200",
            roomClass: "text-indigo-400/80",
          },
          {
            subject: "Fluid Mechanics",
            teacher: "Prof. Lin",
            room: "Lab 105",
            cardClass: "bg-emerald-950/40 border-emerald-500/30 hover:border-emerald-400",
            titleClass: "text-emerald-200",
            roomClass: "text-emerald-400/80",
          },
          { free: true },
          {
            subject: "Thermodynamics",
            teacher: "Dr. Carter",
            room: "Hall A",
            cardClass: "bg-indigo-950/40 border-indigo-500/30 hover:border-indigo-400",
            titleClass: "text-indigo-200",
            roomClass: "text-indigo-400/80",
          },
          {
            subject: "CAD Studio",
            teacher: "Prof. Gomez",
            room: "Design 2",
            cardClass: "bg-violet-950/40 border-violet-500/30 hover:border-violet-400",
            titleClass: "text-violet-200",
            roomClass: "text-violet-400/80",
          },
        ],
      },
      {
        time: "10:00 – 11:00",
        slots: [
          {
            subject: "Solid Mechanics",
            teacher: "Dr. Vance",
            room: "Room 210",
            cardClass: "bg-purple-950/40 border-purple-500/30 hover:border-purple-400",
            titleClass: "text-purple-200",
            roomClass: "text-purple-400/80",
          },
          {
            subject: "CAD Studio",
            teacher: "Prof. Gomez",
            room: "Design 2",
            cardClass: "bg-violet-950/40 border-violet-500/30 hover:border-violet-400",
            titleClass: "text-violet-200",
            roomClass: "text-violet-400/80",
          },
          {
            subject: "Fluid Mechanics",
            teacher: "Prof. Lin",
            room: "Lab 105",
            cardClass: "bg-emerald-950/40 border-emerald-500/30 hover:border-emerald-400",
            titleClass: "text-emerald-200",
            roomClass: "text-emerald-400/80",
          },
          { free: true },
          {
            subject: "Solid Mechanics",
            teacher: "Dr. Vance",
            room: "Room 210",
            cardClass: "bg-purple-950/40 border-purple-500/30 hover:border-purple-400",
            titleClass: "text-purple-200",
            roomClass: "text-purple-400/80",
          },
        ],
      },
      {
        time: "11:30 – 12:30",
        slots: [
          {
            subject: "Materials Lab",
            teacher: "Dr. Vance",
            room: "Bay 3",
            cardClass: "bg-amber-950/40 border-amber-500/30 hover:border-amber-400",
            titleClass: "text-amber-200",
            roomClass: "text-amber-400/80",
          },
          { free: true },
          {
            subject: "Robotics Intro",
            teacher: "Dr. Sato",
            room: "Mechatron",
            cardClass: "bg-fuchsia-950/40 border-fuchsia-500/30 hover:border-fuchsia-400",
            titleClass: "text-fuchsia-200",
            roomClass: "text-fuchsia-400/80",
          },
          {
            subject: "Fluid Mechanics",
            teacher: "Prof. Lin",
            room: "Lab 105",
            cardClass: "bg-emerald-950/40 border-emerald-500/30 hover:border-emerald-400",
            titleClass: "text-emerald-200",
            roomClass: "text-emerald-400/80",
          },
          { free: true },
        ],
      },
    ],
  },
  faculty: {
    label: "Faculty Grid",
    windowTitle: "Faculty Allocation — Dr. Adams & Dept. Teaching Load",
    metaPrimary: "16 hrs / week • Cap: 20 hrs",
    metaSecondary: "0 Back-to-Back Overloads",
    rows: [
      {
        time: "09:00 – 10:00",
        slots: [
          {
            subject: "CS-3A • Algorithms",
            teacher: "Dr. Smith",
            room: "Lab 201",
            cardClass: "bg-indigo-950/40 border-indigo-500/30 hover:border-indigo-400",
            titleClass: "text-indigo-200",
            roomClass: "text-indigo-400/80",
          },
          { free: true },
          {
            subject: "AI-3B • Machine Learning",
            teacher: "Dr. Adams",
            room: "Room 304",
            cardClass: "bg-purple-950/40 border-purple-500/30 hover:border-purple-400",
            titleClass: "text-purple-200",
            roomClass: "text-purple-400/80",
          },
          {
            subject: "Office Hours",
            teacher: "Dr. Adams",
            room: "Suite 4B",
            cardClass: "bg-amber-950/40 border-amber-500/30 hover:border-amber-400",
            titleClass: "text-amber-200",
            roomClass: "text-amber-400/80",
          },
          {
            subject: "CS-3A • Algorithms",
            teacher: "Dr. Smith",
            room: "Lab 201",
            cardClass: "bg-indigo-950/40 border-indigo-500/30 hover:border-indigo-400",
            titleClass: "text-indigo-200",
            roomClass: "text-indigo-400/80",
          },
        ],
      },
      {
        time: "10:00 – 11:00",
        slots: [
          {
            subject: "CS-2A • Databases",
            teacher: "Dr. Patel",
            room: "Room 102",
            cardClass: "bg-emerald-950/40 border-emerald-500/30 hover:border-emerald-400",
            titleClass: "text-emerald-200",
            roomClass: "text-emerald-400/80",
          },
          {
            subject: "Research Prep",
            teacher: "Dr. Adams",
            room: "Protected",
            cardClass: "bg-violet-950/40 border-violet-500/30 hover:border-violet-400",
            titleClass: "text-violet-200",
            roomClass: "text-violet-400/80",
          },
          { free: true },
          {
            subject: "AI-3A • Deep Learning",
            teacher: "Dr. Adams",
            room: "Room 304",
            cardClass: "bg-purple-950/40 border-purple-500/30 hover:border-purple-400",
            titleClass: "text-purple-200",
            roomClass: "text-purple-400/80",
          },
          {
            subject: "CS-2B • Databases",
            teacher: "Dr. Patel",
            room: "Room 102",
            cardClass: "bg-emerald-950/40 border-emerald-500/30 hover:border-emerald-400",
            titleClass: "text-emerald-200",
            roomClass: "text-emerald-400/80",
          },
        ],
      },
      {
        time: "11:30 – 12:30",
        slots: [
          { free: true },
          {
            subject: "AI Practical Lab",
            teacher: "Dr. Adams",
            room: "GPU Lab 4",
            cardClass: "bg-fuchsia-950/40 border-fuchsia-500/30 hover:border-fuchsia-400",
            titleClass: "text-fuchsia-200",
            roomClass: "text-fuchsia-400/80",
          },
          {
            subject: "Dept. Sync",
            teacher: "All Faculty",
            room: "Boardroom",
            cardClass: "bg-amber-950/40 border-amber-500/30 hover:border-amber-400",
            titleClass: "text-amber-200",
            roomClass: "text-amber-400/80",
          },
          { free: true },
          {
            subject: "Thesis Review",
            teacher: "Dr. Adams",
            room: "Room 304",
            cardClass: "bg-purple-950/40 border-purple-500/30 hover:border-purple-400",
            titleClass: "text-purple-200",
            roomClass: "text-purple-400/80",
          },
        ],
      },
    ],
  },
};

export default function Home() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [activeTab, setActiveTab] = useState<"cs" | "mech" | "faculty">("cs");

  const currentPreset = SCHEDULE_PRESETS[activeTab];

  return (
    <>
      <Head>
        <title>The Phoenix — Automated Academic Timetable Scheduling</title>
        <meta
          name="description"
          content="Generate conflict-free schedules for faculty, departments, and classrooms in seconds. Balance teacher workloads, optimize space, and export to Excel with one click."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-[#0B0F17] text-slate-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200 font-sans">
        {/* BEGIN: SiteNavigation */}
        <header className="fixed top-0 left-0 right-0 z-50 glass-nav transition-all duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            {/* Brand Logo */}
            <Link
              className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg p-1"
              href="/"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-400 p-[1px] shadow-lg shadow-indigo-500/25 flex items-center justify-center">
                <div className="w-full h-full bg-[#0F1420] rounded-[11px] flex items-center justify-center">
                  {/* Flame / Geometric Phoenix Icon */}
                  <svg
                    className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform duration-200"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
                  </svg>
                </div>
              </div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                The Phoenix
              </span>
            </Link>

            {/* Center Navigation Links */}
            <nav className="hidden md:flex items-center space-x-1 border border-white/5 bg-slate-900/60 rounded-full px-4 py-1.5 shadow-inner">
              <a
                className="px-3.5 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                href="#features"
              >
                Features
              </a>
              <a
                className="px-3.5 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                href="#interactive-preview"
              >
                Timetables
              </a>
              <a
                className="px-3.5 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                href="#metrics"
              >
                Analytics
              </a>
              <Link
                className="px-3.5 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                href="/generate"
              >
                How It Works
              </Link>
            </nav>

            {/* Right Action CTAs */}
            <div className="flex items-center gap-3">
              <Link
                className="text-sm font-medium text-slate-300 hover:text-white px-3.5 py-2 transition-colors"
                href={isLoggedIn ? "/dashboard" : "/login"}
              >
                {isLoggedIn ? "Dashboard" : "Sign In"}
              </Link>
              <Link
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-lg shadow-md shadow-indigo-600/30 transition-all duration-200 transform hover:-translate-y-0.5"
                href="/generate"
              >
                Book Demo
              </Link>
            </div>
          </div>
        </header>
        {/* END: SiteNavigation */}

        {/* BEGIN: HeroSection */}
        <main className="relative pt-32 pb-24 overflow-hidden">
          {/* Ambient Radial Background Glows */}
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-b from-indigo-500/15 via-violet-500/5 to-transparent blur-3xl pointer-events-none -z-10" />
          <div className="absolute -top-24 right-10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -z-10" />

          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-6 pb-12">
            {/* Status Pill Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/90 border border-indigo-500/25 shadow-lg shadow-indigo-950/40 text-xs font-semibold text-indigo-300 mb-8 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
              </span>
              <span>Automated Timetable Scheduling 2.0</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400 font-normal">AI Constraint Engine</span>
            </div>

            {/* Hero Main Heading */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.12]">
              Academic Timetables, <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-indigo-400 via-violet-300 to-indigo-200 bg-clip-text text-transparent">
                Simplified
              </span>
            </h1>

            {/* Value Proposition Subheading */}
            <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
              Generate conflict-free schedules for faculty, departments, and classrooms in seconds.
              Balance teacher workloads, optimize space, and export to Excel with one click.
            </p>

            {/* Primary & Secondary CTA Buttons */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all duration-200 shadow-xl shadow-indigo-600/35 hover:shadow-indigo-500/50 hover:-translate-y-0.5"
                href="/create"
              >
                <span>Get Started Free</span>
                <svg
                  className="w-4 h-4 transition-transform group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                  />
                </svg>
              </Link>
              <button
                onClick={() => router.push("/generate")}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-medium text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-600 transition-all duration-200"
                type="button"
              >
                <svg className="w-4 h-4 text-indigo-400" fill="currentColor" viewBox="0 0 24 24">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                <span>Open Generator</span>
              </button>
            </div>

            {/* Trust Bar / Institutions */}
            <div className="mt-14 pt-8 border-t border-white/[0.06] max-w-4xl mx-auto">
              <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-6">
                Trusted by academic deans &amp; registrars across 250+ institutions
              </p>
              <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-60 grayscale hover:grayscale-0 transition duration-300">
                <span className="font-bold tracking-tight text-slate-400 text-sm flex items-center gap-1.5">
                  <svg
                    className="w-4 h-4 text-indigo-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                  </svg>
                  OXFORD ACADEMY
                </span>
                <span className="font-bold tracking-tight text-slate-400 text-sm flex items-center gap-1.5">
                  <svg
                    className="w-4 h-4 text-indigo-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="m4.93 4.93 4.24 4.24" />
                  </svg>
                  STANFORD DEPT. CS
                </span>
                <span className="font-bold tracking-tight text-slate-400 text-sm flex items-center gap-1.5">
                  <svg
                    className="w-4 h-4 text-indigo-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  </svg>
                  BERKELEY POLYTECH
                </span>
                <span className="font-bold tracking-tight text-slate-400 text-sm flex items-center gap-1.5">
                  <svg
                    className="w-4 h-4 text-indigo-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <rect height="18" rx="2" width="18" x="3" y="3" />
                  </svg>
                  TORONTO TECH
                </span>
              </div>
            </div>
          </section>

          {/* BEGIN: InteractiveSchedulePreview */}
          <section
            className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-4"
            data-purpose="hero-schedule-mockup"
            id="interactive-preview"
          >
            {/* Outer Browser Mockup Window */}
            <div className="rounded-2xl glass-panel p-1.5 shadow-2xl shadow-indigo-950/80 border border-white/10 ring-1 ring-white/5">
              {/* Window Top Bar */}
              <div className="flex flex-wrap items-center justify-between px-4 py-3 bg-[#0d131f]/90 border-b border-white/5 rounded-t-xl gap-4">
                {/* Window Dots */}
                <div className="flex items-center space-x-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                  <span className="ml-3 text-xs font-mono text-slate-400 hidden sm:inline-block">
                    {currentPreset.windowTitle}
                  </span>
                </div>

                {/* Schedule Filters and Conflict-Free Tag */}
                <div className="flex items-center gap-3">
                  <div className="hidden md:flex bg-slate-900/90 p-0.5 rounded-lg border border-white/5 text-xs text-slate-300">
                    {(["cs", "mech", "faculty"] as const).map((key) => {
                      const isActive = activeTab === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setActiveTab(key)}
                          className={
                            isActive
                              ? "px-2.5 py-1 bg-indigo-600/30 text-indigo-300 font-medium rounded-md border border-indigo-500/30"
                              : "px-2.5 py-1 hover:text-white transition-colors"
                          }
                        >
                          {SCHEDULE_PRESETS[key].label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Conflict Free Indicator Pill */}
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-500/30">
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>100% Conflict-free</span>
                  </span>
                </div>
              </div>

              {/* Schedule Action Subtoolbar */}
              <div className="bg-[#0b101b] px-4 py-2.5 border-b border-white/5 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
                <div className="flex items-center space-x-4">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <svg
                      className="w-3.5 h-3.5 text-indigo-400"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span>{currentPreset.metaPrimary}</span>
                  </span>
                  <span className="hidden sm:inline-block text-slate-600">|</span>
                  <span className="hidden sm:flex items-center gap-1.5 text-slate-300">
                    <svg
                      className="w-3.5 h-3.5 text-emerald-400"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    <span>{currentPreset.metaSecondary}</span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => router.push("/view")}
                    className="px-2.5 py-1 text-xs rounded border border-white/10 hover:border-slate-500 bg-slate-900 text-slate-300 hover:text-white flex items-center gap-1"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                      />
                    </svg>
                    <span>Export .XLSX</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push("/generate")}
                    className="px-2.5 py-1 text-xs rounded border border-indigo-500/40 bg-indigo-950/40 text-indigo-300 hover:bg-indigo-900/50 flex items-center gap-1"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                      />
                    </svg>
                    <span>Regenerate</span>
                  </button>
                </div>
              </div>

              {/* Schedule Grid Table */}
              <div className="overflow-x-auto custom-scrollbar bg-[#090D15]/95 rounded-b-xl p-3 sm:p-5">
                <table className="w-full text-left border-collapse min-w-[720px]">
                  <thead>
                    <tr className="border-b border-white/5 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                      <th className="py-3 px-3 w-28 text-slate-500 font-mono">Time</th>
                      <th className="py-3 px-3">Monday</th>
                      <th className="py-3 px-3">Tuesday</th>
                      <th className="py-3 px-3">Wednesday</th>
                      <th className="py-3 px-3">Thursday</th>
                      <th className="py-3 px-3">Friday</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs divide-y divide-white/5">
                    {currentPreset.rows.map((row) => (
                      <tr key={row.time} className="hover:bg-white/[0.01]">
                        <td className="py-3 px-3 text-slate-500 font-mono whitespace-nowrap align-top">
                          {row.time}
                        </td>
                        {row.slots.map((slot, idx) =>
                          slot.free ? (
                            <td key={idx} className="p-2 align-top">
                              <div className="h-14 border border-dashed border-white/5 rounded-xl flex items-center justify-center text-slate-600 font-mono text-[11px]">
                                — Free —
                              </div>
                            </td>
                          ) : (
                            <td key={idx} className="p-2 align-top">
                              <div
                                className={`border p-2.5 rounded-xl transition duration-150 shadow-sm ${slot.cardClass}`}
                              >
                                <div className={`font-semibold ${slot.titleClass}`}>
                                  {slot.subject}
                                </div>
                                <div className="text-[11px] text-slate-400 mt-0.5 flex justify-between">
                                  <span>{slot.teacher}</span>
                                  <span className={slot.roomClass}>{slot.room}</span>
                                </div>
                              </div>
                            </td>
                          )
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
          {/* END: InteractiveSchedulePreview */}
        </main>
        {/* END: HeroSection */}

        {/* BEGIN: ImpactStatsSection */}
        <section className="border-y border-white/5 bg-[#090D15]/80 py-12" data-purpose="metrics-bar" id="metrics">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-white/5">
              <div className="p-4">
                <div className="text-4xl lg:text-5xl font-extrabold bg-gradient-to-r from-indigo-400 to-violet-300 bg-clip-text text-transparent">
                  98%
                </div>
                <div className="text-base font-semibold text-slate-200 mt-2">
                  Scheduling Time Saved
                </div>
                <p className="text-sm text-slate-400 mt-1">
                  Reduced planning cycles from 3 manual weeks to 15 seconds.
                </p>
              </div>
              <div className="p-4">
                <div className="text-4xl lg:text-5xl font-extrabold bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                  0%
                </div>
                <div className="text-base font-semibold text-slate-200 mt-2">
                  Room &amp; Faculty Conflicts
                </div>
                <p className="text-sm text-slate-400 mt-1">
                  Algorithmic double-booking prevention with guaranteed constraints.
                </p>
              </div>
              <div className="p-4">
                <div className="text-4xl lg:text-5xl font-extrabold bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
                  15,000+
                </div>
                <div className="text-base font-semibold text-slate-200 mt-2">
                  Schedules Generated
                </div>
                <p className="text-sm text-slate-400 mt-1">
                  Flawlessly serving departments, faculties, and unified campuses.
                </p>
              </div>
            </div>
          </div>
        </section>
        {/* END: ImpactStatsSection */}

        {/* BEGIN: FeaturesSection */}
        <section
          className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          data-purpose="core-features"
          id="features"
        >
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs uppercase font-bold tracking-widest text-indigo-400 mb-3">
              Architected for Higher Education
            </h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Designed for Reliable Scheduling
            </p>
            <p className="text-slate-400 mt-3 text-base sm:text-lg">
              Eliminate tedious spreadsheets, overlapping lectures, and dissatisfied faculty with our
              mathematical optimization engine.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <Link
              href="/generate"
              className="glass-panel p-6 rounded-2xl hover:border-indigo-500/40 transition-all duration-200 group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 group-hover:bg-indigo-500/20 transition-all duration-200">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-white mt-5">Intelligent Constraint Engine</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                  Strictly enforces professor unavailabilities, max consecutive hours, specialized
                  lab requirements, and room capacities.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 flex items-center text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
                Learn about solver <span className="ml-1">→</span>
              </div>
            </Link>

            {/* Feature 2 */}
            <Link
              href="/generate"
              className="glass-panel p-6 rounded-2xl hover:border-indigo-500/40 transition-all duration-200 group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 group-hover:bg-emerald-500/20 transition-all duration-200">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-white mt-5">Instant Conflict Resolution</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                  Detects overlaps in real time and offers automated alternative placements without
                  disrupting the rest of the syllabus.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 flex items-center text-xs font-semibold text-emerald-400 group-hover:text-emerald-300">
                Auto-rerouting logic <span className="ml-1">→</span>
              </div>
            </Link>

            {/* Feature 3 */}
            <Link
              href="/analytics"
              className="glass-panel p-6 rounded-2xl hover:border-indigo-500/40 transition-all duration-200 group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 group-hover:scale-110 group-hover:bg-violet-500/20 transition-all duration-200">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <line x1="19" x2="19" y1="8" y2="14" />
                    <line x1="22" x2="16" y1="11" y2="11" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-white mt-5">Workload &amp; Equity Balance</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                  Distribute teaching loads fairly across junior and senior educators. Minimize
                  faculty transit times between campus halls.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 flex items-center text-xs font-semibold text-violet-400 group-hover:text-violet-300">
                View equity metrics <span className="ml-1">→</span>
              </div>
            </Link>

            {/* Feature 4 */}
            <Link
              href="/view"
              className="glass-panel p-6 rounded-2xl hover:border-indigo-500/40 transition-all duration-200 group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 group-hover:bg-amber-500/20 transition-all duration-200">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" x2="12" y1="15" y2="3" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-white mt-5">One-Click SIS &amp; Excel Sync</h3>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                  Native exports to Microsoft Excel (.xlsx), CSV, Canvas LMS, Banner, Google
                  Calendar, and direct PDF generation for students.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 flex items-center text-xs font-semibold text-amber-400 group-hover:text-amber-300">
                Supported formats <span className="ml-1">→</span>
              </div>
            </Link>
          </div>
        </section>
        {/* END: FeaturesSection */}

        {/* BEGIN: CallToActionBanner */}
        <section className="py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8" id="pricing">
          <div className="relative rounded-3xl overflow-hidden glass-panel p-8 sm:p-14 border border-indigo-500/30 text-center">
            {/* Ambient Glow Behind CTA */}
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/20 via-violet-900/30 to-indigo-950/20 pointer-events-none" />
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Ready to automate your next semester&apos;s schedule?
              </h2>
              <p className="mt-4 text-slate-300 text-base sm:text-lg">
                Join leading universities and high schools. Generate your first complete,
                conflict-free timetable in under 5 minutes.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  className="px-7 py-3.5 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-xl shadow-indigo-600/40 transition-all duration-200 hover:-translate-y-0.5"
                  href="/create"
                >
                  Start Free 30-Day Trial
                </Link>
                <Link
                  className="px-7 py-3.5 rounded-xl font-medium text-slate-200 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 transition-all duration-200"
                  href="/generate"
                >
                  Request Institutional Demo
                </Link>
              </div>
              <p className="mt-4 text-xs text-slate-500">
                No credit card required • GDPR &amp; FERPA Compliant • Instant setup
              </p>
            </div>
          </div>
        </section>
        {/* END: CallToActionBanner */}

        {/* BEGIN: SiteFooter */}
        <footer className="border-t border-white/5 bg-[#080C14] text-slate-400 py-12 text-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Brand & Copyright */}
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
                </svg>
              </div>
              <span className="font-semibold text-slate-200 text-base">The Phoenix</span>
              <span className="text-xs text-slate-600 ml-2">
                © 2026 The Phoenix Scheduling Inc. All rights reserved.
              </span>
            </div>

            {/* Links */}
            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
              <Link className="hover:text-white transition-colors" href="/create">
                Documentation
              </Link>
              <a className="hover:text-white transition-colors" href="#features">
                Privacy Policy
              </a>
              <a className="hover:text-white transition-colors" href="#metrics">
                Terms of Service
              </a>
              <a className="hover:text-white transition-colors" href="#interactive-preview">
                Security
              </a>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Engine Status: Optimal</span>
              </div>
            </div>
          </div>
        </footer>
        {/* END: SiteFooter */}
      </div>
    </>
  );
}
