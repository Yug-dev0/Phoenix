import React, { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import AppNavbar from "@/components/AppNavbar";
import { useAuth } from "@/lib/context/AuthContext";
import { apiRequest, getBackendUrl, getAuthHeaders } from "@/lib/backendApi";
import { useToast } from "@/components/ui/use-toast";
import { Progress } from "@/components/ui/progress";
import axios from "axios";
import {
  Users,
  BookOpen,
  Calendar,
  Clock,
  Zap,
  Layers,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  Database,
  ShieldCheck,
} from "lucide-react";

interface ConfigSummary {
  subjectsCount: number;
  teachersCount: number;
  classesCount: number;
  periodsCount: number;
}

interface TeacherWorkload {
  current_load: number;
  max_capacity: number;
  utilization_percent: number;
  subjects_taught: number;
  workload_status?: string;
}

export default function DashboardOverview() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const { toast } = useToast();

  const [userId, setUserId] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [seedingSample, setSeedingSample] = useState(false);

  const [configSummary, setConfigSummary] = useState<ConfigSummary>({
    subjectsCount: 0,
    teachersCount: 0,
    classesCount: 0,
    periodsCount: 0,
  });
  const [periodsScheduled, setPeriodsScheduled] = useState(0);
  const [conflicts, setConflicts] = useState<string[]>([]);
  const [teacherWorkload, setTeacherWorkload] = useState<Record<string, TeacherWorkload>>({});
  const [hasTimetable, setHasTimetable] = useState(false);

  const fetchDashboardData = useCallback(async (uid: string) => {
    setLoading(true);
    try {
      const backend = getBackendUrl();
      const headers = getAuthHeaders();

      const [configRes, analyticsRes, workloadRes, conflictsRes] = await Promise.allSettled([
        apiRequest("/generator/config", {
          method: "POST",
          body: JSON.stringify({ user_id: uid }),
        }),
        axios.get(`${backend}/scheduler/analytics/${uid}`, { headers }),
        axios.get(`${backend}/scheduler/teacher-workload/${uid}`, { headers }),
        axios.get(`${backend}/scheduler/conflicts/${uid}`, { headers }),
      ]);

      if (configRes.status === "fulfilled" && configRes.value?.status === "success") {
        const cfg = configRes.value.config;
        setConfigSummary({
          subjectsCount: cfg?.available_subjects?.length || 0,
          teachersCount: cfg?.available_teachers?.length || 0,
          classesCount: cfg?.available_classes?.length || 0,
          periodsCount: cfg?.time_slots?.length || 0,
        });
      }

      if (
        analyticsRes.status === "fulfilled" &&
        analyticsRes.value.data?.status === "success"
      ) {
        const data = analyticsRes.value.data.data;
        setPeriodsScheduled(data?.schedule_stats?.total_periods_scheduled || 0);
        setHasTimetable((data?.schedule_stats?.total_periods_scheduled || 0) > 0);
      }

      if (
        workloadRes.status === "fulfilled" &&
        workloadRes.value.data?.status === "success"
      ) {
        setTeacherWorkload(workloadRes.value.data.data || {});
      }

      if (
        conflictsRes.status === "fulfilled" &&
        conflictsRes.value.data?.status === "success"
      ) {
        setConflicts(conflictsRes.value.data.conflicts || []);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard summary:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedUserId = localStorage.getItem("userId");
    const storedUsername = localStorage.getItem("username");
    setUserId(storedUserId);
    setUsername(storedUsername);

    if (storedUserId) {
      fetchDashboardData(storedUserId);
    } else {
      setLoading(false);
    }
  }, [fetchDashboardData]);

  const handleLoadSampleData = async () => {
    if (!userId) {
      router.push("/login");
      return;
    }
    setSeedingSample(true);
    try {
      const res = await apiRequest("/setup_sample_data", {
        method: "POST",
        body: JSON.stringify({ user_id: userId }),
      });
      if (res.status === "success") {
        toast({
          title: "Sample dataset loaded",
          description: `Loaded ${res.data?.subjects ?? 6} subjects, ${res.data?.teachers ?? 5} faculty, and ${res.data?.classes ?? 3} classes.`,
        });
        await fetchDashboardData(userId);
      } else {
        throw new Error(res.message || "Failed to load sample data");
      }
    } catch (err: any) {
      toast({
        title: "Sample data error",
        description: err.message || "Unable to seed sample data.",
        variant: "destructive",
      });
    } finally {
      setSeedingSample(false);
    }
  };

  const teacherEntries = Object.entries(teacherWorkload);
  const avgUtilization =
    teacherEntries.length > 0
      ? Math.round(
          teacherEntries.reduce((sum, [, t]) => sum + (t.utilization_percent || 0), 0) /
            teacherEntries.length
        )
      : 0;

  const dataReady =
    configSummary.teachersCount > 0 &&
    configSummary.classesCount > 0 &&
    configSummary.subjectsCount > 0;

  return (
    <>
      <Head>
        <title>Workspace Dashboard — The Phoenix</title>
        <meta
          name="description"
          content="Central command center for academic timetable setup, AI generation, conflict validation, and workload analytics."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-[#0B0F17] text-slate-100 antialiased relative overflow-x-hidden font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
        {/* Ambient Radial Glows */}
        <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[480px] bg-gradient-to-b from-indigo-500/15 via-violet-500/5 to-transparent blur-3xl z-0" />
        <div className="pointer-events-none fixed -top-24 right-10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl z-0" />

        <AppNavbar />

        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-8">
          {/* Header Banner */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-indigo-500/25 text-xs font-semibold text-indigo-300">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>
                  {conflicts.length === 0
                    ? "Scheduler Engine: Optimal • 0 Conflicts"
                    : `${conflicts.length} Conflict(s) Need Attention`}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {username ? `Welcome back, ${username}` : "Academic Scheduling Dashboard"}
              </h1>
              <p className="text-sm text-slate-400 max-w-2xl">
                Manage faculty rosters, configure constraint rules, generate conflict-free timetable
                variations, and audit teaching load equity from one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isLoggedIn && !dataReady && (
                <button
                  type="button"
                  onClick={handleLoadSampleData}
                  disabled={seedingSample}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-200 bg-slate-900/90 hover:bg-slate-800 border border-white/10 transition-all flex items-center gap-2 disabled:opacity-60"
                >
                  {seedingSample ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                  ) : (
                    <Database className="w-4 h-4 text-indigo-400" />
                  )}
                  <span>{seedingSample ? "Seeding..." : "Load Sample Data"}</span>
                </button>
              )}

              <Link
                href="/create"
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-200 bg-slate-900/90 hover:bg-slate-800 border border-white/10 transition-all flex items-center gap-2"
              >
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>Setup Data</span>
              </Link>

              <Link
                href="/generate"
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
              >
                <Zap className="w-4 h-4" />
                <span>Open Generator</span>
              </Link>
            </div>
          </div>

          {/* Auth Notice if not signed in */}
          {!isLoggedIn && !userId && (
            <div className="glass-panel rounded-2xl p-6 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">Sign in to sync your institution</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Sign in or create an account to persist faculty rosters, subjects, and generated
                    timetables to your workspace.
                  </p>
                </div>
              </div>
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors self-start sm:self-center"
              >
                Sign In / Register
              </Link>
            </div>
          )}

          {/* 4 KPI Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-indigo-500/35 transition-colors">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Users className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono text-slate-400">Roster</span>
              </div>
              <div className="mt-4 text-3xl font-extrabold text-white font-mono">
                {loading ? "—" : configSummary.teachersCount}
              </div>
              <div className="text-xs text-slate-400 mt-1">Faculty Members</div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-emerald-500/35 transition-colors">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono text-slate-400">Catalog</span>
              </div>
              <div className="mt-4 text-3xl font-extrabold text-white font-mono">
                {loading ? "—" : configSummary.subjectsCount}
              </div>
              <div className="text-xs text-slate-400 mt-1">Active Subjects</div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-violet-500/35 transition-colors">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                  <Calendar className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono text-slate-400">Cohorts</span>
              </div>
              <div className="mt-4 text-3xl font-extrabold text-white font-mono">
                {loading ? "—" : configSummary.classesCount}
              </div>
              <div className="text-xs text-slate-400 mt-1">Classes &amp; Sections</div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-amber-500/35 transition-colors">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <Clock className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono text-slate-400">Scheduled</span>
              </div>
              <div className="mt-4 text-3xl font-extrabold text-white font-mono">
                {loading ? "—" : periodsScheduled}
              </div>
              <div className="text-xs text-slate-400 mt-1">Weekly Periods Placed</div>
            </div>
          </div>

          {/* 3-Step Workflow Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/create"
              className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-indigo-500/40 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-indigo-400">
                    Step 01
                  </span>
                  {dataReady ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-500/30">
                      <CheckCircle2 className="w-3 h-3" /> Configured
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-900 text-slate-400 border border-white/10">
                      Pending
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-white mt-4">Setup Academic Data</h2>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                  Import faculty Excel sheets, define course credit limits, and curate your
                  department subject catalog.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-white/5 flex items-center text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
                <span>Manage rosters &amp; subjects</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/generate"
              className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-violet-500/40 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-violet-400">
                    Step 02
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-950/60 text-indigo-300 border border-indigo-500/30">
                    <Sparkles className="w-3 h-3" /> Solver Ready
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white mt-4">Run Constraint Engine</h2>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                  Compute conflict-free schedules in seconds, compare 3x batch variations, and tune
                  daily hour caps.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-white/5 flex items-center text-xs font-semibold text-violet-400 group-hover:text-violet-300">
                <span>Launch timetable generator</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/view"
              className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-emerald-500/40 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                    Step 03
                  </span>
                  {hasTimetable ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-500/30">
                      Active Schedule
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-900 text-slate-400 border border-white/10">
                      Not Generated
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-white mt-4">Inspect &amp; Export Grids</h2>
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                  Browse cohort or faculty-specific weekly matrices, audit conflicts, and export to
                  CSV or Excel.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-white/5 flex items-center text-xs font-semibold text-emerald-400 group-hover:text-emerald-300">
                <span>View active timetables</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>

          {/* Bottom Split: Workload Overview + Validation Health */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-indigo-400" />
                    <span>Faculty Workload Equity</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time utilization across assigned courses
                  </p>
                </div>
                <Link
                  href="/analytics"
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                >
                  <span>Full Analytics</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {teacherEntries.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <Users className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-sm text-slate-400">
                    No generated schedule metrics yet. Run the generator to populate faculty
                    workload charts.
                  </p>
                  <button
                    type="button"
                    onClick={() => router.push("/generate")}
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
                  >
                    Generate First Timetable
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {teacherEntries.slice(0, 5).map(([name, load]) => (
                    <div
                      key={name}
                      className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-200">{name}</span>
                          <span className="text-[11px] text-slate-500">
                            ({load.subjects_taught} subjects)
                          </span>
                        </div>
                        <span className="font-mono text-slate-300">
                          {load.current_load} / {load.max_capacity} hrs ({load.utilization_percent}%)
                        </span>
                      </div>
                      <Progress
                        value={Math.min(load.utilization_percent, 100)}
                        className="h-1.5 bg-slate-800"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="border-b border-white/5 pb-4">
                  <h2 className="text-base font-bold text-white">Schedule Health</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Constraint satisfaction &amp; conflict audit
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Conflict Status</span>
                    {conflicts.length === 0 ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 0 Overlaps
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5" /> {conflicts.length} Conflicts
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Avg. Faculty Utilization</span>
                    <span className="font-mono font-semibold text-indigo-300">
                      {avgUtilization}%
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Daily Time Slots</span>
                    <span className="font-mono font-semibold text-slate-200">
                      {configSummary.periodsCount} periods
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href="/analytics"
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-white/10 transition-colors flex items-center justify-center gap-2"
              >
                <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Open Analytics &amp; Optimizer</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
