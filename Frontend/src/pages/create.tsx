import React, { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import AppNavbar from "@/components/AppNavbar";
import TimetableGrid from "@/components/TimetableGrid";
import SubjectSelector from "@/components/SubjectSelector";
import { Settings, Zap, Eye, Layers } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/lib/supabase";

interface Subject {
  id: string;
  name: string;
  code: string;
  color: string;
  teacher: string;
  department: string;
}

export default function CreateTimetable() {
  const router = useRouter();
  const { toast } = useToast();

  const [userId, setUserId] = useState<string>("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedId = localStorage.getItem("userId") || "";
      setUserId(storedId);

      if (storedId) {
        const fetchSubjects = async () => {
          const { data, error } = await supabase
            .from("Subjects_Clg")
            .select("*")
            .eq("User_id", storedId);

          if (!error && data) {
            const allSubjects = data
              .flatMap((row) => row.details?.subjects || [])
              .map((subject: any) => ({
                id: subject.Subject_ID || subject.Subject_Code,
                name: subject.Subject_Name,
                code: subject.Subject_Code,
                department: subject.Department,
                color: subject.color || "#4F46E5",
                teacher: subject.teacher || "",
              }));
            setSubjects(allSubjects);
          }
        };

        fetchSubjects();
      }
    }
  }, []);

  return (
    <>
      <Head>
        <title>Setup Faculty & Courses — The Phoenix</title>
        <meta
          name="description"
          content="Upload faculty allocations, class structures, and manage subject catalogs before generating schedules."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-[#0B0F17] text-slate-100 antialiased relative overflow-x-hidden font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
        <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[480px] bg-gradient-to-b from-indigo-500/15 via-violet-500/5 to-transparent blur-3xl z-0" />
        <div className="pointer-events-none fixed -top-24 right-10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl z-0" />

        <AppNavbar />

        {/* Main Content */}
        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-6">
          {/* Header */}
          <div className="glass-panel rounded-2xl p-6 border border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900/90 border border-indigo-500/25 text-[11px] font-semibold text-indigo-300 mb-2">
                <Layers className="w-3.5 h-3.5" />
                <span>Academic Workspace Setup</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Setup Academic Data
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Upload your faculty roster, course catalog, and subjects before running the scheduler.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden px-3.5 py-2 rounded-xl text-xs font-medium text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-white/10 transition-colors flex items-center gap-1.5"
              >
                <Settings className="w-3.5 h-3.5 text-indigo-400" />
                <span>{isSidebarOpen ? "Hide Subjects" : "Subjects"}</span>
              </button>

              <button
                onClick={() => router.push("/view")}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-white/10 transition-colors flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5 text-indigo-400" />
                <span>View Timetables</span>
              </button>

              <button
                onClick={() => router.push("/generate")}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Generate</span>
              </button>
            </div>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Faculty & Courses Management */}
            <div className="lg:col-span-2 space-y-6">
              <TimetableGrid />
            </div>

            {/* Subject Selector Sidebar */}
            <div className={`lg:block ${isSidebarOpen ? "block" : "hidden lg:block"}`}>
              <div className="sticky top-24">
                <SubjectSelector
                  isOpen={isSidebarOpen}
                  onToggle={() => setIsSidebarOpen(false)}
                  userId={userId}
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
