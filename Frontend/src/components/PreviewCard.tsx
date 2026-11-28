import React, { useMemo, useState } from "react";
import { Calendar, Clock, User, BookOpen, Download, Share2, MapPin } from "lucide-react";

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
  timeSlot?: string;
  class_name?: string;
  room?: string;
}

interface PreviewCardProps {
  title: string;
  timetableData: { [key: string]: TimetableEntry };
  className?: string;
  onExport?: () => void;
  onShare?: () => void;
}

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const periods = [1, 2, 3, 4, 5, 6];

const PreviewCard: React.FC<PreviewCardProps> = ({
  title,
  timetableData,
  className = "",
  onExport,
  onShare,
}) => {
  const [teacherView, setTeacherView] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<string | null>(null);

  const getCellKey = (day: string, period: number) => `${day}-${period}`;

  const teachers = useMemo(() => {
    const set = new Set<string>();
    Object.values(timetableData).forEach((entry) => {
      if (entry?.subject?.teacher) set.add(entry.subject.teacher);
    });
    return Array.from(set);
  }, [timetableData]);

  const teacherMap = useMemo(() => {
    const map: Record<string, Record<string, TimetableEntry>> = {};
    Object.entries(timetableData).forEach(([key, entry]) => {
      const teacher = entry?.subject?.teacher || "TBA";
      if (!map[teacher]) map[teacher] = {};
      map[teacher][key] = entry;
    });
    return map;
  }, [timetableData]);

  React.useEffect(() => {
    if (!selectedTeacher && teachers.length > 0) setSelectedTeacher(teachers[0]);
  }, [teachers, selectedTeacher]);

  const getTotalSubjects = () => {
    const subjects = new Set<string>();
    Object.values(timetableData).forEach((entry) => {
      if (entry?.subject?.id) subjects.add(entry.subject.id);
    });
    return subjects.size;
  };

  const getTotalClasses = () => {
    return Object.keys(timetableData).length;
  };

  const renderOverviewCell = (key: string) => {
    const entry = timetableData[key];
    return (
      <div
        key={key}
        className={`p-2.5 rounded-xl min-h-[58px] flex flex-col justify-between border text-left transition-colors ${
          entry
            ? "bg-indigo-950/35 border-indigo-500/30 hover:border-indigo-400"
            : "bg-transparent border-dashed border-white/10"
        }`}
      >
        {entry ? (
          <>
            <div className="flex items-center justify-between gap-1">
              <span className="font-semibold text-xs text-indigo-100 truncate">
                {entry.subject.name}
              </span>
              <span className="text-[10px] text-indigo-300/80 font-mono">
                {entry.subject.code}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 truncate mt-1">
              {entry.subject.teacher || "TBA"}
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center">
            <span className="text-[11px] text-slate-600 font-mono">—</span>
          </div>
        )}
      </div>
    );
  };

  const renderTeacherCell = (key: string, teacherKey: string | null) => {
    if (!teacherKey) {
      return (
        <div className="p-2 border border-dashed border-white/10 rounded-xl bg-transparent flex items-center justify-center min-h-[58px]">
          <span className="text-[11px] text-slate-600 font-mono">—</span>
        </div>
      );
    }
    const entry = teacherMap[teacherKey]?.[key];
    if (!entry) {
      return (
        <div className="p-2 border border-dashed border-white/10 rounded-xl bg-transparent flex items-center justify-center min-h-[58px]">
          <span className="text-[11px] text-slate-600 font-mono">—</span>
        </div>
      );
    }

    return (
      <div
        key={key}
        className="p-2.5 rounded-xl min-h-[58px] flex flex-col justify-between bg-violet-950/35 border border-violet-500/30 hover:border-violet-400 text-left transition-colors"
      >
        <div className="text-xs font-semibold text-violet-100 truncate">
          {entry.class_name ?? entry.subject.name}
        </div>
        <div className="text-[10px] text-violet-300/80 font-mono truncate mt-0.5">
          {entry.subject.name}
        </div>
        {entry.room && (
          <div className="text-[9px] text-slate-400 mt-1 flex items-center gap-1">
            <MapPin className="w-2.5 h-2.5 text-slate-500" />
            <span className="truncate">{entry.room}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`glass-panel rounded-2xl border border-white/10 overflow-hidden ${className}`}>
      {/* Header */}
      <div className="p-5 border-b border-white/5 bg-[#0d131f]/70">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-300">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{title}</h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {getTotalSubjects()} Subjects • {getTotalClasses()} Slots • {teachers.length} Faculty
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center p-0.5 rounded-xl bg-slate-900/80 border border-white/10">
              <button
                type="button"
                onClick={() => setTeacherView(false)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  !teacherView
                    ? "bg-indigo-600/25 text-indigo-200 border border-indigo-500/30"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                Cohort View
              </button>
              <button
                type="button"
                onClick={() => setTeacherView(true)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  teacherView
                    ? "bg-indigo-600/25 text-indigo-200 border border-indigo-500/30"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                Faculty View
              </button>
            </div>

            {onExport && (
              <button
                type="button"
                onClick={onExport}
                title="Download CSV"
                className="p-2 rounded-lg text-slate-300 hover:text-white bg-slate-900/80 border border-white/10 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            )}

            {onShare && (
              <button
                type="button"
                onClick={onShare}
                title="Share"
                className="p-2 rounded-lg text-slate-300 hover:text-white bg-slate-900/80 border border-white/10 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="p-5 bg-[#090D15]/90">
        {teacherView && (
          <div className="mb-4 p-3.5 rounded-xl bg-slate-900/70 border border-white/5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Select Faculty Member</span>
              <span className="font-mono text-slate-500">{teachers.length} available</span>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto custom-scrollbar pr-1">
              {teachers.map((t) => {
                const count = Object.keys(teacherMap[t] || {}).length;
                const isSelected = selectedTeacher === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTeacher(t)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                      isSelected
                        ? "bg-indigo-600/30 text-indigo-200 border border-indigo-500/40"
                        : "bg-[#090D15] text-slate-400 border border-white/10 hover:text-white"
                    }`}
                  >
                    <span>{t}</span>
                    <span className="ml-1 opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="overflow-x-auto custom-scrollbar">
          <div className="min-w-[680px]">
            {/* Headers */}
            <div className="grid grid-cols-6 gap-2 mb-2 text-xs text-center font-semibold uppercase tracking-wider">
              <div className="p-2.5 text-slate-400 bg-slate-900/80 rounded-xl border border-white/5 font-mono">
                Period
              </div>
              {days.map((day) => (
                <div
                  key={day}
                  className="p-2.5 text-slate-300 bg-slate-900/80 rounded-xl border border-white/5"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Rows */}
            <div className="space-y-2">
              {periods.map((period) => (
                <div key={period} className="grid grid-cols-6 gap-2">
                  <div className="p-2.5 bg-slate-900/60 border border-white/5 rounded-xl flex items-center justify-center text-center">
                    <span className="text-xs font-bold text-slate-200">P{period}</span>
                  </div>
                  {days.map((day) => {
                    const key = getCellKey(day, period);
                    return teacherView
                      ? renderTeacherCell(key, selectedTeacher)
                      : renderOverviewCell(key);
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreviewCard;
