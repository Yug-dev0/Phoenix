import React, { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import AppNavbar from "@/components/AppNavbar";
import PreviewCard from "@/components/PreviewCard";
import {
  Calendar,
  Download,
  Edit,
  RefreshCw,
  Clock,
  Users,
  BookOpen,
  Share2,
  BarChart3,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/context/AuthContext";
import { Progress } from "@/components/ui/progress";
import axios from "axios";
import { getBackendUrl, getAuthHeaders } from "@/lib/backendApi";

interface Subject {
  id: string;
  name: string;
  code: string;
  color: string;
  teacher: string;
  department: string;
}

interface TimetableEntry {
  subject: Subject;
  timeSlot: string;
}

interface StoredTimetableData {
  subjects: Subject[];
  timetableData: { [key: string]: TimetableEntry };
  generatedAt: string;
}

interface ScheduleAnalytics {
  generation_method: string;
  teacher_workload: Record<string, TeacherWorkload>;
  validation_issues: string[];
  schedule_stats: {
    total_classes: number;
    total_periods_scheduled: number;
    unique_subjects: number;
    unique_teachers: number;
    average_periods_per_class: number;
  };
  efficiency_metrics: Record<string, any>;
}

interface TeacherWorkload {
  current_load: number;
  max_capacity: number;
  utilization_percent: number;
  subjects_taught: number;
  workload_status?: "overloaded" | "optimal" | "underutilized" | "good";
}

export default function ViewTimetable() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [storedData, setStoredData] = useState<StoredTimetableData | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [availableClasses, setAvailableClasses] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<ScheduleAnalytics | null>(null);
  const [teacherWorkload, setTeacherWorkload] = useState<Record<string, TeacherWorkload>>({});
  const [conflicts, setConflicts] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"timetable" | "analytics" | "teachers">("timetable");

  const fetchAnalyticsData = useCallback(async (userId: string) => {
    try {
      const backendUrl = getBackendUrl();
      const headers = getAuthHeaders();

      const [analyticsResponse, workloadResponse, conflictsResponse] = await Promise.allSettled([
        axios.get(`${backendUrl}/scheduler/analytics/${userId}`, { headers }),
        axios.get(`${backendUrl}/scheduler/teacher-workload/${userId}`, { headers }),
        axios.get(`${backendUrl}/scheduler/conflicts/${userId}`, { headers }),
      ]);

      if (analyticsResponse.status === "fulfilled" && analyticsResponse.value.data?.status === "success") {
        setAnalytics(analyticsResponse.value.data.data);
      }
      if (workloadResponse.status === "fulfilled" && workloadResponse.value.data?.status === "success") {
        setTeacherWorkload(workloadResponse.value.data.data);
      }
      if (conflictsResponse.status === "fulfilled" && conflictsResponse.value.data?.status === "success") {
        setConflicts(conflictsResponse.value.data.conflicts || []);
      }
    } catch (error) {
      console.error("Error loading analytics:", error);
    }
  }, []);

  const fetchTimetableFromSupabase = useCallback(
    async (userId: string) => {
      try {
        const { data: supabaseData, error } = await supabase
          .from("Timetables_Clg")
          .select("details")
          .eq("User_id", userId)
          .order("created_at", { ascending: false })
          .limit(1);

        if (error || !supabaseData || supabaseData.length === 0 || !supabaseData[0]?.details) {
          setStoredData(null);
          return;
        }

        const timetableEntries = supabaseData[0].details;
        let entriesArray: any[] = [];

        if (Array.isArray(timetableEntries)) {
          entriesArray = timetableEntries;
        } else if (timetableEntries && typeof timetableEntries === "object") {
          if (timetableEntries.classes && Array.isArray(timetableEntries.classes)) {
            entriesArray = timetableEntries.classes;
          } else if (timetableEntries.entries && Array.isArray(timetableEntries.entries)) {
            entriesArray = timetableEntries.entries;
          } else if (timetableEntries.timetable && Array.isArray(timetableEntries.timetable)) {
            entriesArray = timetableEntries.timetable;
          } else {
            try {
              entriesArray = Object.values(timetableEntries)
                .flat()
                .filter((item) => item && typeof item === "object");
            } catch {
              entriesArray = [];
            }
          }
        }

        if (!Array.isArray(entriesArray) || entriesArray.length === 0) {
          setStoredData(null);
          return;
        }

        const classSet = new Set<string>();
        entriesArray.forEach((entry: any) => {
          if (entry && entry.class_name && typeof entry.class_name === "string") {
            classSet.add(entry.class_name);
          }
        });

        const classes = Array.from(classSet);
        setAvailableClasses(classes);

        const targetClass = selectedClass || classes[0] || "";
        if (!selectedClass && classes.length > 0) {
          setSelectedClass(classes[0]);
        }

        const currentClassEntries = entriesArray.filter((entry: any) => entry?.class_name === targetClass);

        const formattedTimetableData: { [key: string]: TimetableEntry } = {};
        const uniqueSubjects = new Map<string, Subject>();

        const colors = [
          "bg-blue-500",
          "bg-indigo-500",
          "bg-violet-500",
          "bg-emerald-500",
          "bg-teal-500",
          "bg-amber-500",
        ];

        if (currentClassEntries.length > 0) {
          const selectedClassData = currentClassEntries[0];
          const schedule = selectedClassData.schedule || [];

          schedule.forEach((scheduleEntry: any) => {
            if (
              scheduleEntry &&
              scheduleEntry.subject &&
              scheduleEntry.day &&
              scheduleEntry.period !== undefined
            ) {
              const key = `${scheduleEntry.day}-${scheduleEntry.period}`;
              const subject: Subject = {
                id: scheduleEntry.subject,
                name: scheduleEntry.subject,
                code:
                  scheduleEntry.subject.length > 4
                    ? scheduleEntry.subject.substring(0, 4).toUpperCase()
                    : scheduleEntry.subject.toUpperCase(),
                color:
                  colors[
                    Math.abs(
                      scheduleEntry.subject.split("").reduce((a: number, b: string) => a + b.charCodeAt(0), 0)
                    ) % colors.length
                  ],
                teacher: scheduleEntry.teacher || "TBA",
                department: "General",
              };

              uniqueSubjects.set(scheduleEntry.subject, subject);

              formattedTimetableData[key] = {
                subject,
                timeSlot:
                  scheduleEntry.start_time && scheduleEntry.end_time
                    ? `${scheduleEntry.start_time} - ${scheduleEntry.end_time}`
                    : `0${8 + scheduleEntry.period}:00 - 0${9 + scheduleEntry.period}:00`,
              };
            }
          });
        }

        const formattedData: StoredTimetableData = {
          subjects: Array.from(uniqueSubjects.values()) as Subject[],
          timetableData: formattedTimetableData,
          generatedAt: new Date().toISOString(),
        };

        setStoredData(formattedData);
      } catch (err: any) {
        console.error("Error fetching timetable data:", err?.message || err);
        setStoredData(null);
      }
    },
    [selectedClass]
  );

  useEffect(() => {
    const fetchTimetableData = async () => {
      setLoading(true);
      try {
        const userId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;
        if (!userId) {
          setStoredData(null);
          setLoading(false);
          return;
        }

        await Promise.all([fetchTimetableFromSupabase(userId), fetchAnalyticsData(userId)]);
      } catch (err: any) {
        console.error("Error fetching data:", err?.message || err);
        setStoredData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchTimetableData();
  }, [fetchTimetableFromSupabase, fetchAnalyticsData]);

  const exportTimetable = () => {
    if (!storedData || !storedData.timetableData) return;

    const escapeCsv = (v: any) => {
      if (v === null || v === undefined) return "";
      const s = String(v);
      if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };

    const rows: string[] = [];
    rows.push(["Day", "Period", "Time", "Subject", "Teacher"].map(escapeCsv).join(","));

    Object.entries(storedData.timetableData).forEach(([key, entry]) => {
      const [day = "", period = ""] = String(key).split("-");
      const time = entry?.timeSlot ?? "";
      const subjectName = entry?.subject?.name ?? entry?.subject ?? "";
      const teacherName = entry?.subject?.teacher ?? "";
      rows.push([day, period, time, subjectName, teacherName].map(escapeCsv).join(","));
    });

    const csv = rows.join("\r\n");
    const base = selectedClass || availableClasses[0] || "timetable";
    const safeBase = base.replace(/[^\w\-]+/g, "_");
    const filename = `timetable-${safeBase}.csv`;

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => window.URL.revokeObjectURL(url), 100);
  };

  const shareTimetable = () => {
    if (navigator.share && storedData) {
      navigator.share({
        title: `${selectedClass} Timetable`,
        text: `Check out the timetable for ${selectedClass}`,
        url: window.location.href,
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex items-center justify-center relative overflow-hidden font-sans">
        <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[480px] bg-gradient-to-b from-indigo-500/15 via-violet-500/5 to-transparent blur-3xl z-0" />
        <AppNavbar />
        <div className="glass-panel p-8 rounded-2xl border border-white/10 text-center max-w-xs space-y-3 relative z-10">
          <RefreshCw className="w-6 h-6 animate-spin text-indigo-400 mx-auto" />
          <h2 className="text-base font-bold text-white">Loading Schedule</h2>
          <p className="text-xs text-slate-400">Querying active timetable records...</p>
        </div>
      </div>
    );
  }

  if (!storedData) {
    return (
      <div className="min-h-screen bg-[#0B0F17] text-slate-100 relative overflow-hidden font-sans">
        <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[480px] bg-gradient-to-b from-indigo-500/15 via-violet-500/5 to-transparent blur-3xl z-0" />
        <AppNavbar />
        <div className="relative z-10 max-w-md mx-auto px-4 py-36 text-center">
          <div className="glass-panel p-8 rounded-2xl border border-white/10 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto">
              <Calendar className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-white">No Timetable Generated</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upload your faculty and course structure, then generate your first schedule.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => router.push("/create")}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-white/10"
              >
                Setup Data
              </button>
              <button
                onClick={() => router.push("/generate")}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500"
              >
                Generate
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>View Timetables — The Phoenix</title>
        <meta
          name="description"
          content="Review active schedules, conflict validations, and faculty assignments."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-[#0B0F17] text-slate-100 antialiased relative overflow-x-hidden font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
        <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[480px] bg-gradient-to-b from-indigo-500/15 via-violet-500/5 to-transparent blur-3xl z-0" />
        <div className="pointer-events-none fixed -top-24 right-10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl z-0" />

        <AppNavbar />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-6">
          {/* Header */}
          <div className="glass-panel rounded-2xl p-6 border border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-[11px] font-semibold text-emerald-400 mb-2">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{conflicts.length === 0 ? "100% Conflict-free" : `${conflicts.length} Issue(s)`}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Academic Timetable
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Viewing schedule for cohort{" "}
                <span className="text-indigo-300 font-semibold">{selectedClass || "Class"}</span> •
                Generated on {new Date(storedData.generatedAt).toLocaleDateString()}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {availableClasses.length > 0 && (
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-slate-200 text-xs font-medium focus:outline-none focus:border-indigo-500"
                >
                  {availableClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      Cohort: {cls}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={() => router.push("/create")}
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-white/10 transition-colors flex items-center gap-1.5"
              >
                <Edit className="w-3.5 h-3.5 text-indigo-400" />
                <span>Edit Data</span>
              </button>

              <button
                type="button"
                onClick={exportTimetable}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-600/25 transition-all flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Conflict Alert */}
          {conflicts.length > 0 && (
            <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-xs flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-rose-300">Schedule Conflicts Detected</h4>
                <ul className="mt-1 space-y-0.5 text-rose-200/90 font-mono text-[11px]">
                  {conflicts.slice(0, 3).map((conflict, i) => (
                    <li key={i}>• {conflict}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900/70 border border-white/10">
            {[
              { id: "timetable", label: "Timetable Grid", icon: Calendar },
              { id: "analytics", label: "Quality Audit", icon: BarChart3 },
              { id: "teachers", label: "Faculty Load", icon: Users },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-2 px-3.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                    isActive
                      ? "bg-indigo-600/25 text-indigo-200 border border-indigo-500/30"
                      : "text-slate-400 hover:text-white border border-transparent"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: Timetable */}
          {activeTab === "timetable" && (
            <PreviewCard
              title={`${selectedClass} Schedule`}
              timetableData={storedData.timetableData}
              onExport={exportTimetable}
              onShare={shareTimetable}
            />
          )}

          {/* Tab 2: Analytics */}
          {activeTab === "analytics" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
                <h3 className="text-sm font-bold text-white">Schedule Efficiency</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5 font-mono text-slate-400">
                      <span>Average Periods / Class</span>
                      <span className="text-white font-semibold">
                        {analytics?.schedule_stats?.average_periods_per_class || 0}
                      </span>
                    </div>
                    <Progress
                      value={(analytics?.schedule_stats?.average_periods_per_class || 0) * 12}
                      className="h-1.5 bg-slate-800"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5 font-mono text-slate-400">
                      <span>Faculty Utilization</span>
                      <span className="text-white font-semibold">
                        {Object.values(teacherWorkload).length > 0
                          ? Math.round(
                              Object.values(teacherWorkload).reduce(
                                (acc, teacher) => acc + teacher.utilization_percent,
                                0
                              ) / Object.values(teacherWorkload).length
                            )
                          : 0}
                        %
                      </span>
                    </div>
                    <Progress
                      value={
                        Object.values(teacherWorkload).length > 0
                          ? Object.values(teacherWorkload).reduce(
                              (acc, teacher) => acc + teacher.utilization_percent,
                              0
                            ) / Object.values(teacherWorkload).length
                          : 0
                      }
                      className="h-1.5 bg-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-3 text-xs">
                <h3 className="text-sm font-bold text-white">Validation Checks</h3>
                <div className="space-y-2.5 font-mono">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-white/5">
                    <span className="text-slate-400">Conflict Count</span>
                    <span className={conflicts.length === 0 ? "text-emerald-400" : "text-rose-400"}>
                      {conflicts.length === 0 ? "0 (Clean)" : `${conflicts.length} Issues`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-white/5">
                    <span className="text-slate-400">Method</span>
                    <span className="text-indigo-300">
                      {analytics?.generation_method === "smart_scheduler" ? "Smart Engine" : "Standard"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Teachers */}
          {activeTab === "teachers" && (
            <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-4">
              <h3 className="text-sm font-bold text-white">Faculty Workload Allocation</h3>
              <div className="grid gap-3">
                {Object.entries(teacherWorkload).map(([teacherName, workload]) => (
                  <div
                    key={teacherName}
                    className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-200">{teacherName}</span>
                        <span className="text-[11px] text-slate-500 ml-2">
                          ({workload.subjects_taught} subjects)
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-300">
                        {workload.current_load} / {workload.max_capacity} hrs ({workload.utilization_percent}%)
                      </span>
                    </div>
                    <Progress value={workload.utilization_percent} className="h-1.5 bg-slate-800" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
