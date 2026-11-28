import React, { useState, useEffect, useCallback } from "react";
import {
  BarChart3,
  Users,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  TrendingUp,
  Clock,
  BookOpen,
  Calendar,
  Zap,
} from "lucide-react";
import axios from "axios";
import { useAuth } from "@/lib/context/AuthContext";
import { getBackendUrl, getAuthHeaders } from "@/lib/backendApi";
import { useToast } from "@/components/ui/use-toast";
import { Progress } from "@/components/ui/progress";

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

const SchedulerDashboard: React.FC = () => {
  const { isLoggedIn } = useAuth();
  const { toast } = useToast();
  const [analytics, setAnalytics] = useState<ScheduleAnalytics | null>(null);
  const [teacherWorkload, setTeacherWorkload] = useState<Record<string, TeacherWorkload>>({});
  const [conflicts, setConflicts] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "workload" | "optimization">("overview");

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const userId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;
      if (!userId) return;

      const backend = getBackendUrl();
      const headers = getAuthHeaders();

      const [analyticsResponse, workloadResponse, conflictsResponse] = await Promise.allSettled([
        axios.get(`${backend}/scheduler/analytics/${userId}`, { headers }),
        axios.get(`${backend}/scheduler/teacher-workload/${userId}`, { headers }),
        axios.get(`${backend}/scheduler/conflicts/${userId}`, { headers }),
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
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      loadAnalytics();
    }
  }, [isLoggedIn, loadAnalytics]);

  const optimizeSchedule = async () => {
    try {
      setIsOptimizing(true);
      const userId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;
      if (!userId) {
        toast({
          title: "Session Expired",
          description: "Please sign in to optimize schedule.",
          variant: "destructive",
        });
        return;
      }

      const backend = getBackendUrl();
      const headers = getAuthHeaders();

      const response = await axios.post(`${backend}/scheduler/optimize/${userId}`, {}, { headers });
      if (response.data.status === "success") {
        toast({
          title: "Schedule Optimized",
          description: "Workload rebalanced successfully.",
        });
        loadAnalytics();
      } else {
        throw new Error(response.data.message || "Failed to optimize schedule");
      }
    } catch (error: any) {
      toast({
        title: "Optimization Notice",
        description: error.response?.data?.detail || error.message || "Error optimizing schedule.",
        variant: "destructive",
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto p-6 text-center">
        <div className="glass-panel p-8 rounded-2xl border border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">Sign In Required</h3>
          <p className="text-xs text-slate-400">Please sign in to view schedule analytics.</p>
        </div>
      </div>
    );
  }

  if (loading && !analytics) {
    return (
      <div className="max-w-md mx-auto p-6 text-center">
        <div className="glass-panel p-8 rounded-2xl border border-white/10 space-y-3">
          <RefreshCw className="w-6 h-6 animate-spin text-indigo-400 mx-auto" />
          <h3 className="text-base font-bold text-white">Loading Analytics</h3>
          <p className="text-xs text-slate-400">Evaluating timetable statistics...</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="max-w-md mx-auto p-6 text-center">
        <div className="glass-panel p-8 rounded-2xl border border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No Analytics Found</h3>
          <p className="text-xs text-slate-400">
            Generate a timetable first to review metrics and workload distribution.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900/90 border border-indigo-500/25 text-[11px] font-semibold text-indigo-300 mb-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Efficiency &amp; Equity Audit</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Schedule Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Overview of timetable efficiency, teacher workloads, and optimization status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={optimizeSchedule}
            disabled={isOptimizing}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isOptimizing ? "animate-spin" : ""}`} />
            <span>{isOptimizing ? "Optimizing..." : "Re-Optimize Schedule"}</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-white/10 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono text-white">
              {analytics.schedule_stats?.total_classes || 0}
            </div>
            <div className="text-xs text-slate-400">Total Classes</div>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/10 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono text-white">
              {analytics.schedule_stats?.total_periods_scheduled || 0}
            </div>
            <div className="text-xs text-slate-400">Periods Scheduled</div>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/10 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 flex-shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono text-white">
              {analytics.schedule_stats?.unique_subjects || 0}
            </div>
            <div className="text-xs text-slate-400">Unique Subjects</div>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/10 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 flex-shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-mono text-white">
              {analytics.schedule_stats?.unique_teachers || 0}
            </div>
            <div className="text-xs text-slate-400">Faculty Members</div>
          </div>
        </div>
      </div>

      {/* Conflicts Alert */}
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

      {/* Tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900/70 border border-white/10">
        {[
          { id: "overview", label: "Overview", icon: BarChart3 },
          { id: "workload", label: "Faculty Workload", icon: Users },
          { id: "optimization", label: "Recommendations", icon: Zap },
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

      {/* Tab: Overview */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-white">Efficiency Metrics</h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5 font-mono text-slate-400">
                  <span>Periods per Class</span>
                  <span className="text-white font-semibold">
                    {analytics.schedule_stats?.average_periods_per_class || 0}
                  </span>
                </div>
                <Progress
                  value={(analytics.schedule_stats?.average_periods_per_class || 0) * 12}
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
            <h3 className="text-sm font-bold text-white">Quality Summary</h3>
            <div className="space-y-2.5 font-mono">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="text-slate-400">Conflicts Detected</span>
                <span className={conflicts.length === 0 ? "text-emerald-400" : "text-rose-400"}>
                  {conflicts.length === 0 ? "0 Issues" : `${conflicts.length} Issues`}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="text-slate-400">Scheduling Method</span>
                <span className="text-indigo-300">
                  {analytics.generation_method === "smart_scheduler" ? "Smart Engine" : "Standard"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Workload */}
      {activeTab === "workload" && (
        <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3 text-xs">
            <h3 className="text-sm font-bold text-white">Teacher Assignments</h3>
            <span className="text-slate-400 font-mono">
              {Object.keys(teacherWorkload).length} teachers
            </span>
          </div>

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
                      ({workload.subjects_taught} subjects assigned)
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

      {/* Tab: Recommendations */}
      {activeTab === "optimization" && (
        <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-white border-b border-white/5 pb-3">
            Schedule Insights
          </h3>

          <div className="space-y-2.5">
            {conflicts.length > 0 && (
              <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>Resolve {conflicts.length} conflicts to achieve zero overlaps.</span>
              </div>
            )}

            {Object.values(teacherWorkload).some((t) => t.workload_status === "overloaded") && (
              <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 flex items-center gap-2.5">
                <Users className="w-4 h-4 flex-shrink-0" />
                <span>Some faculty members are assigned above their max credit capacity.</span>
              </div>
            )}

            {conflicts.length === 0 &&
              !Object.values(teacherWorkload).some((t) => t.workload_status === "overloaded") && (
                <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  <span>Your schedule is balanced and conflict-free.</span>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SchedulerDashboard;
