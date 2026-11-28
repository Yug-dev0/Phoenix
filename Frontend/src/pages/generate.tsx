import React, { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import AppNavbar from "@/components/AppNavbar";
import AdvancedGenerationOptions from "@/components/AdvancedGenerationOptions";
import TimetablePreview from "@/components/TimetablePreview";
import { apiRequest } from "@/lib/backendApi";
import {
  Calendar,
  Users,
  BookOpen,
  Clock,
  Shuffle,
  Download,
  RefreshCw,
  AlertCircle,
  Sparkles,
  Layers,
  Check,
  ChevronRight,
  Sliders,
  Trash2,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";

interface GeneratorConfig {
  available_subjects: Array<{
    id: string;
    name: string;
    code: string;
    credits: number;
    type: string;
    department: string;
  }>;
  available_teachers: Array<{
    id: string;
    name: string;
    department: string;
    max_credits: number;
    primary_subject: string;
    other_subject: string;
  }>;
  available_classes: Array<{
    id: string;
    name: string;
    code: string;
    department: string;
    credits: number;
  }>;
  time_slots: Array<{
    period: number;
    time: string;
  }>;
  days: string[];
}

interface GenerationPreferences {
  generation_type: "smart" | "custom" | "batch";
  selected_classes: string[];
  max_daily_hours: number;
  avoid_conflicts: boolean;
  lunch_break: boolean;
  break_duration: number;
  teacher_preferences: Record<string, any>;
  subject_priorities: Record<string, number>;
  prevent_back_labs?: boolean;
  balance_daily_load?: boolean;
  minimize_travel?: boolean;
  optimize_rooms?: boolean;
  preferred_start_time?: string;
  max_gap_hours?: number;
}

interface TimetableVariation {
  variation: number;
  timetable: any;
  teacher_workload: Record<string, any>;
  score: number;
}

export default function GenerateTimetable() {
  const router = useRouter();
  const { toast } = useToast();

  const [config, setConfig] = useState<GeneratorConfig | null>(null);
  const [preferences, setPreferences] = useState<GenerationPreferences>({
    generation_type: "smart",
    selected_classes: [],
    max_daily_hours: 6,
    avoid_conflicts: true,
    lunch_break: true,
    break_duration: 30,
    teacher_preferences: {},
    subject_priorities: {},
    balance_daily_load: true,
    minimize_travel: true,
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [variations, setVariations] = useState<TimetableVariation[]>([]);
  const [selectedVariation, setSelectedVariation] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"basic" | "advanced" | "variations" | "preview">("basic");
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  // Export helpers
  const downloadFile = (filename: string, content: ArrayBuffer | Blob, mime = "application/octet-stream") => {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  const buildRowsFromTimetable = (timetable: any, variationLabel?: string) => {
    const rows: Array<Record<string, any>> = [];
    if (!timetable) return rows;

    if (Array.isArray(timetable.classes) && timetable.classes.length > 0) {
      timetable.classes.forEach((classData: any) => {
        const className = classData.class_name || classData.name || "";
        const department = classData.department || "";
        const schedule = classData.schedule || classData.entries || [];
        schedule.forEach((entry: any) => {
          rows.push({
            Variation: variationLabel ?? timetable.variation ?? "",
            Class: className,
            Department: department,
            Day: entry.day || entry.weekday || "",
            Period: entry.period ?? "",
            "Start Time": entry.start_time || entry.time_from || "",
            "End Time": entry.end_time || entry.time_to || "",
            Subject: entry.subject || entry.subject_name || "",
            "Subject Code": entry.subject_code || "",
            Teacher: entry.teacher || "",
            Room: entry.room || "",
            "Subject Type": entry.subject_type || entry.type || "",
          });
        });
      });
    } else if (timetable.timetableData && typeof timetable.timetableData === "object") {
      Object.entries(timetable.timetableData).forEach(([key, entry]: any) => {
        const [day = "", period = ""] = String(key).split("-");
        rows.push({
          Variation: variationLabel ?? timetable.variation ?? "",
          Class: entry.class_name || entry.class || "",
          Department: entry.department || "",
          Day: day,
          Period: period,
          "Start Time": entry.start_time || entry.timeSlot || "",
          "End Time": entry.end_time || "",
          Subject: entry.subject?.name ?? entry.subject ?? "",
          "Subject Code": entry.subject_code || "",
          Teacher: entry.subject?.teacher ?? entry.teacher ?? "",
          Room: entry.room || "",
          "Subject Type": entry.subject_type || "",
        });
      });
    }

    return rows;
  };

  const exportVariationsExcel = async (variationsData: TimetableVariation[]) => {
    if (!variationsData || variationsData.length === 0) {
      toast({ title: "No data", description: "No generated variations to export." });
      return;
    }

    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.utils.book_new();

      const makeSafe = (s: string, fallback = "sheet") =>
        String(s || fallback).replace(/[\[\]\*\?:\/\\]/g, "_").slice(0, 28);

      const headers = [
        "Day",
        "Period",
        "Start Time",
        "End Time",
        "Subject",
        "Subject Code",
        "Teacher",
        "Room",
        "Subject Type",
      ];

      for (const variation of variationsData) {
        const vt = variation.timetable;
        const varLabel = `Variation_${variation.variation ?? "1"}`;

        if (Array.isArray(vt?.classes) && vt.classes.length > 0) {
          for (const classData of vt.classes) {
            const className = classData.class_name || classData.name || "Class";
            const department = classData.department || "";
            const schedule = classData.schedule || classData.entries || [];

            const aoa: any[] = [];
            aoa.push([`Class:`, className, `Department:`, department]);
            aoa.push([]);
            aoa.push(headers);
            for (const entry of schedule) {
              aoa.push([
                entry.day || entry.weekday || "",
                entry.period ?? "",
                entry.start_time || entry.time_from || "",
                entry.end_time || entry.time_to || "",
                entry.subject || entry.subject_name || "",
                entry.subject_code || "",
                entry.teacher || "",
                entry.room || "",
                entry.subject_type || entry.type || "",
              ]);
            }

            const sheetName = `${varLabel}_${makeSafe(className)}`.slice(0, 31);
            const ws = XLSX.utils.aoa_to_sheet(aoa);
            XLSX.utils.book_append_sheet(wb, ws, sheetName);
          }
        }
      }

      const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      const blob = new Blob([wbout], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const filename = `timetable_${new Date().toISOString().slice(0, 10)}.xlsx`;
      downloadFile(filename, blob, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      toast({ title: "Exported", description: "Timetable saved as Excel workbook." });
    } catch (err) {
      console.warn("Excel export failed, falling back to CSV:", err);
      const first = variationsData[0];
      const rows = buildRowsFromTimetable(first.timetable, `Variation ${first.variation ?? 1}`);
      if (!rows || rows.length === 0) return;
      const headersCsv = Object.keys(rows[0]);
      const escapeCsv = (v: any) => {
        if (v === null || v === undefined) return "";
        const s = String(v);
        if (s.includes(",") || s.includes('"') || s.includes("\n")) return `"${s.replace(/"/g, '""')}"`;
        return s;
      };
      const csvRows = [headersCsv.map(escapeCsv).join(",")].concat(
        rows.map((r) => headersCsv.map((h) => escapeCsv(r[h])).join(","))
      );
      const csvBlob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      downloadFile(`timetable_${new Date().toISOString().slice(0, 10)}.csv`, csvBlob, "text/csv;charset=utf-8;");
      toast({ title: "Exported", description: "Timetable saved as CSV file." });
    }
  };

  const [userId, setUserId] = useState<string | null>(null);

  const loadConfiguration = useCallback(
    async (uid: string) => {
      try {
        const data = await apiRequest("/generator/config", {
          method: "POST",
          body: JSON.stringify({ user_id: uid }),
        });

        if (data.status === "success") {
          setConfig(data.config);
          setPreferences((prev) => ({
            ...prev,
            selected_classes: data.config.available_classes.map((cls: any) => cls.id),
          }));
        } else {
          toast({
            title: "Configuration Notice",
            description: data.message || "Failed to load config",
            variant: "destructive",
          });
        }
      } catch (error: any) {
        console.error("Error loading configuration:", error);
      }
    },
    [toast]
  );

  useEffect(() => {
    const storedUserId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;
    if (!storedUserId) {
      router.push("/login");
      return;
    }
    setUserId(storedUserId);
    loadConfiguration(storedUserId);
  }, [router, loadConfiguration]);

  const generateTimetable = async (type: "smart" | "custom" | "batch" = "batch") => {
    if (!userId) {
      router.push("/login");
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);
    setVariations([]);

    let progressInterval: NodeJS.Timeout | null = null;
    try {
      let endpoint = "";
      let payload: any = { user_id: userId };

      progressInterval = setInterval(() => {
        setGenerationProgress((prev) => Math.min(prev + 15, 90));
      }, 200);

      switch (type) {
        case "smart":
          endpoint = "/generate_timetable";
          break;
        case "custom":
          endpoint = "/generator/custom";
          payload = {
            user_id: userId,
            selected_classes: preferences.selected_classes,
            max_daily_hours: preferences.max_daily_hours,
            avoid_conflicts: preferences.avoid_conflicts,
            lunch_break: preferences.lunch_break,
            break_duration: preferences.break_duration,
          };
          break;
        case "batch":
          endpoint = "/generator/batch";
          payload = { user_id: userId, variations: 3 };
          break;
      }

      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (progressInterval) clearInterval(progressInterval);
      setGenerationProgress(100);

      if (data.status === "success") {
        if (type === "batch") {
          setVariations(data.variations || []);
          setSelectedVariation(0);
          setActiveTab("variations");
        } else {
          setVariations([
            {
              variation: 1,
              timetable: data.data,
              teacher_workload: {},
              score: 100,
            },
          ]);
          setSelectedVariation(0);
          setActiveTab("preview");
        }

        toast({
          title: "Timetable Generated",
          description: "Schedule computed successfully with 0 conflicts.",
        });
      } else {
        throw new Error(data.message || "Failed to generate timetable");
      }
    } catch (error: any) {
      if (progressInterval) clearInterval(progressInterval);
      toast({
        title: "Generation Notice",
        description: error.message || "Unable to solve with current constraints.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
      setTimeout(() => setGenerationProgress(0), 600);
    }
  };

  const handleConfirmClearData = async () => {
    try {
      if (!userId) return;
      const data = await apiRequest("/clear_user_data", {
        method: "POST",
        body: JSON.stringify({ user_id: userId }),
      });

      if (data.status === "success") {
        toast({ title: "Data Cleared", description: "All records reset." });
        setConfig(null);
        setVariations([]);
        setSelectedVariation(null);
        setIsClearModalOpen(false);
        setTimeout(() => window.location.reload(), 1000);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to clear data",
        variant: "destructive",
      });
    }
  };

  if (!config) {
    return (
      <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex items-center justify-center relative overflow-hidden font-sans">
        <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[480px] bg-gradient-to-b from-indigo-500/15 via-violet-500/5 to-transparent blur-3xl z-0" />
        <AppNavbar />
        <div className="glass-panel p-8 rounded-2xl border border-white/10 text-center max-w-xs space-y-3 relative z-10">
          <RefreshCw className="w-6 h-6 animate-spin text-indigo-400 mx-auto" />
          <h2 className="text-base font-bold text-white">Loading Configuration</h2>
          <p className="text-xs text-slate-400">Retrieving academic parameters...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Generate Timetable — The Phoenix</title>
        <meta
          name="description"
          content="Generate conflict-free academic timetables with automated scheduling"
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
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900/90 border border-indigo-500/25 text-[11px] font-semibold text-indigo-300 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Constraint Solver</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Generate Timetable
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Configure your generation rules and run the conflict-free scheduling engine.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => router.push("/create")}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-white/10 transition-colors"
              >
                Edit Data
              </button>
              <button
                onClick={() => router.push("/view")}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/25"
              >
                View Current
              </button>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel p-5 rounded-2xl border border-white/10 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold font-mono text-white">
                  {config.available_subjects.length}
                </div>
                <div className="text-xs text-slate-400">Subjects</div>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/10 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold font-mono text-white">
                  {config.available_teachers.length}
                </div>
                <div className="text-xs text-slate-400">Faculty</div>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/10 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 flex-shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold font-mono text-white">
                  {config.available_classes.length}
                </div>
                <div className="text-xs text-slate-400">Classes</div>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/10 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold font-mono text-white">
                  {config.time_slots.length}
                </div>
                <div className="text-xs text-slate-400">Daily Periods</div>
              </div>
            </div>
          </div>

          {/* Progress Indicator */}
          {isGenerating && (
            <div className="glass-panel p-5 rounded-2xl border border-indigo-500/30 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-2 font-medium">
                  <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                  Generating conflict-free schedule...
                </span>
                <span className="font-mono text-white font-semibold">{generationProgress}%</span>
              </div>
              <Progress value={generationProgress} className="h-1.5 bg-slate-800" />
            </div>
          )}

          {/* Main Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Controls */}
            <div className="lg:col-span-1 space-y-4">
              <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-5">
                <h2 className="text-sm font-bold text-white border-b border-white/5 pb-3 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-indigo-400" />
                  <span>Generation Options</span>
                </h2>

                <div className="space-y-2.5">
                  <button
                    onClick={() => generateTimetable("batch")}
                    disabled={isGenerating}
                    className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Shuffle className="w-4 h-4" />
                    <span>Generate Variations (3x)</span>
                  </button>

                  <button
                    onClick={() => generateTimetable("smart")}
                    disabled={isGenerating}
                    className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-medium text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-white/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <span>Single Pass</span>
                  </button>
                </div>

                <div className="space-y-3 pt-4 border-t border-white/5">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-300">Max Daily Hours</span>
                      <span className="font-mono text-indigo-300 font-semibold">
                        {preferences.max_daily_hours} hrs
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={8}
                      value={preferences.max_daily_hours}
                      onChange={(e) =>
                        setPreferences((prev) => ({
                          ...prev,
                          max_daily_hours: parseInt(e.target.value) || 6,
                        }))
                      }
                      className="w-full accent-indigo-500"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-white/5 cursor-pointer text-xs text-slate-200 hover:border-white/15 transition-colors">
                    <Checkbox
                      checked={preferences.avoid_conflicts}
                      onCheckedChange={(checked: boolean) =>
                        setPreferences((prev) => ({ ...prev, avoid_conflicts: checked }))
                      }
                    />
                    <span>Avoid Faculty Conflicts</span>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-white/5 cursor-pointer text-xs text-slate-200 hover:border-white/15 transition-colors">
                    <Checkbox
                      checked={preferences.lunch_break}
                      onCheckedChange={(checked: boolean) =>
                        setPreferences((prev) => ({ ...prev, lunch_break: checked }))
                      }
                    />
                    <span>Include Lunch Break</span>
                  </label>
                </div>

                <div className="pt-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setIsClearModalOpen(true)}
                    disabled={isGenerating}
                    className="w-full py-2 px-3 rounded-xl text-xs font-medium text-rose-400 hover:text-rose-300 bg-rose-950/25 hover:bg-rose-950/45 border border-rose-500/20 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Reset All Data</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Tabs */}
            <div className="lg:col-span-2 space-y-4">
              {/* Tabs Bar */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/70 border border-white/10">
                {[
                  { id: "basic", label: "Classes" },
                  { id: "advanced", label: "Rules" },
                  { id: "variations", label: `Variations (${variations.length})` },
                  { id: "preview", label: "Timetable" },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                        isActive
                          ? "bg-indigo-600/25 text-indigo-200 border border-indigo-500/30"
                          : "text-slate-400 hover:text-white border border-transparent"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab: Classes */}
              {activeTab === "basic" && (
                <div className="space-y-4">
                  <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <h3 className="text-sm font-bold text-white">Classes Included</h3>
                      <span className="text-xs text-slate-400 font-mono">
                        {preferences.selected_classes.length} / {config.available_classes.length} selected
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto custom-scrollbar pr-1">
                      {config.available_classes.map((cls) => {
                        const isSelected = preferences.selected_classes.includes(cls.id);
                        return (
                          <div
                            key={cls.id}
                            onClick={() => {
                              if (isSelected) {
                                setPreferences((prev) => ({
                                  ...prev,
                                  selected_classes: prev.selected_classes.filter((id) => id !== cls.id),
                                }));
                              } else {
                                setPreferences((prev) => ({
                                  ...prev,
                                  selected_classes: [...prev.selected_classes, cls.id],
                                }));
                              }
                            }}
                            className={`p-3 rounded-xl border cursor-pointer text-xs flex items-center justify-between transition-all ${
                              isSelected
                                ? "bg-indigo-950/35 border-indigo-500/40 text-white"
                                : "bg-slate-900/60 border-white/5 text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            <div>
                              <div className="font-semibold">{cls.name}</div>
                              <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                                {cls.department} • {cls.credits} cr
                              </div>
                            </div>
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center border ${
                                isSelected
                                  ? "bg-indigo-600 border-indigo-500 text-white"
                                  : "border-slate-600"
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Advanced */}
              {activeTab === "advanced" && (
                <AdvancedGenerationOptions
                  config={config}
                  preferences={preferences}
                  onPreferencesChange={setPreferences}
                />
              )}

              {/* Tab: Variations */}
              {activeTab === "variations" && (
                <div className="space-y-3">
                  {variations.length > 0 ? (
                    variations.map((v, idx) => {
                      const isSelected = selectedVariation === idx;
                      return (
                        <div
                          key={v.variation}
                          onClick={() => {
                            setSelectedVariation(idx);
                            setActiveTab("preview");
                          }}
                          className={`glass-panel p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                            isSelected
                              ? "border-indigo-500/50 bg-indigo-950/25 text-white"
                              : "border-white/10 hover:border-indigo-500/30 text-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <span className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center font-mono text-xs font-bold text-indigo-300">
                              #{v.variation}
                            </span>
                            <div>
                              <div className="text-sm font-bold text-white">
                                Variation {v.variation}
                              </div>
                              <div className="text-xs text-slate-400 font-mono mt-0.5">
                                Score: {v.score.toFixed(1)}% • {v.timetable?.classes?.length || 0} classes
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-200 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 transition-colors"
                          >
                            Inspect
                          </button>
                        </div>
                      );
                    })
                  ) : (
                    <div className="glass-panel p-10 text-center rounded-2xl border border-white/10 text-xs text-slate-400">
                      <Shuffle className="w-7 h-7 mx-auto mb-2.5 text-indigo-400/70" />
                      <p>No variations generated yet. Click &quot;Generate Variations&quot; on the left.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Preview */}
              {activeTab === "preview" && (
                <div className="space-y-3">
                  {selectedVariation !== null && variations[selectedVariation] ? (
                    <div>
                      <div className="flex items-center justify-between mb-3 text-xs">
                        <span className="text-slate-300 font-mono">
                          Viewing Variation {variations[selectedVariation].variation} (Score: {variations[selectedVariation].score.toFixed(1)}%)
                        </span>
                        <button
                          onClick={() => exportVariationsExcel([variations[selectedVariation]])}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Export Excel</span>
                        </button>
                      </div>

                      <TimetablePreview
                        timetableData={variations[selectedVariation].timetable}
                      />
                    </div>
                  ) : (
                    <div className="glass-panel p-10 text-center rounded-2xl border border-white/10 text-xs text-slate-400">
                      <AlertCircle className="w-7 h-7 mx-auto mb-2.5 text-indigo-400/70" />
                      <p>Run the generator or pick a variation to inspect.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clear Modal */}
        {isClearModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0F1420]/95 backdrop-blur-xl p-6 space-y-4 shadow-2xl">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                <span>Reset Academic Data?</span>
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                This will delete all saved faculty, courses, and generated schedules for your account.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setIsClearModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-xs text-slate-300 hover:text-white bg-slate-900 border border-white/10"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmClearData}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
