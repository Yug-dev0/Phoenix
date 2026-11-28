import React from "react";
import { Clock, User, BookOpen, MapPin } from "lucide-react";

interface TimetablePreviewProps {
  timetableData: any;
  className?: string;
}

interface ScheduleEntry {
  day: string;
  period: number;
  start_time: string;
  end_time: string;
  subject: string;
  subject_code: string;
  teacher: string;
  room: string;
  subject_type: string;
}

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const periods = [1, 2, 3, 4, 5, 6];

const getSubjectBadgeStyle = (subjectType: string) => {
  switch (subjectType?.toLowerCase()) {
    case "theory":
      return "bg-indigo-950/40 text-indigo-200 border-indigo-500/30 hover:border-indigo-400";
    case "practical":
      return "bg-emerald-950/40 text-emerald-200 border-emerald-500/30 hover:border-emerald-400";
    case "lab":
      return "bg-purple-950/40 text-purple-200 border-purple-500/30 hover:border-purple-400";
    case "field work":
      return "bg-amber-950/40 text-amber-200 border-amber-500/30 hover:border-amber-400";
    default:
      return "bg-slate-900/60 text-slate-200 border-white/10 hover:border-white/25";
  }
};

const getPeriodTimes = (period: number) => {
  switch (period) {
    case 1:
      return "09:00 - 10:00";
    case 2:
      return "10:00 - 11:00";
    case 3:
      return "11:30 - 12:30";
    case 4:
      return "12:30 - 13:30";
    case 5:
      return "14:30 - 15:30";
    case 6:
      return "15:30 - 16:30";
    default:
      return "TBA";
  }
};

const TimetablePreview: React.FC<TimetablePreviewProps> = ({
  timetableData,
  className = "",
}) => {
  if (!timetableData || !timetableData.classes || timetableData.classes.length === 0) {
    return (
      <div className={`glass-panel p-10 text-center rounded-2xl border border-white/10 ${className}`}>
        <Clock className="w-8 h-8 text-indigo-400/70 mx-auto mb-2.5" />
        <h3 className="text-sm font-bold text-white">No Timetable Data</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
          Generate a timetable to preview the weekly schedule matrix.
        </p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {timetableData.classes.map((classData: any, classIndex: number) => {
        const uniqueSubjects = new Set(
          classData.schedule?.map((s: ScheduleEntry) => s.subject).filter(Boolean) || []
        ).size;
        const uniqueTeachers = new Set(
          classData.schedule?.map((s: ScheduleEntry) => s.teacher).filter(Boolean) || []
        ).size;
        const totalPeriods = classData.schedule?.length || 0;

        return (
          <div
            key={classIndex}
            className="glass-panel rounded-2xl border border-white/10 overflow-hidden"
          >
            {/* Class Header */}
            <div className="p-5 border-b border-white/5 flex flex-wrap items-center justify-between gap-2 bg-[#0d131f]/70">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-300">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {classData.class_name || classData.name}
                  </h3>
                  <div className="text-xs text-slate-400">
                    {classData.department} • {totalPeriods} Periods Assigned
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="px-2.5 py-1 rounded-full bg-slate-900/80 border border-white/10">
                  {uniqueSubjects} Subjects
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-900/80 border border-white/10">
                  {uniqueTeachers} Faculty
                </span>
              </div>
            </div>

            {/* Matrix View */}
            <div className="p-4 overflow-x-auto custom-scrollbar bg-[#090D15]/90">
              <div className="min-w-[760px]">
                {/* Header Days Row */}
                <div className="grid grid-cols-7 gap-2 mb-2 text-xs text-center font-semibold uppercase tracking-wider">
                  <div className="p-2.5 text-slate-400 bg-slate-900/80 rounded-xl border border-white/5 font-mono">
                    Period
                  </div>
                  {days.map((day) => (
                    <div
                      key={day}
                      className="p-2.5 text-slate-300 bg-slate-900/80 rounded-xl border border-white/5"
                    >
                      {day.slice(0, 3)}
                    </div>
                  ))}
                </div>

                {/* Periods Matrix */}
                <div className="space-y-2">
                  {periods.map((period) => {
                    const periodEntries: Record<string, ScheduleEntry> = {};
                    classData.schedule?.forEach((entry: ScheduleEntry) => {
                      if (entry.period === period) {
                        periodEntries[entry.day] = entry;
                      }
                    });

                    return (
                      <div key={period} className="grid grid-cols-7 gap-2">
                        {/* Period Label */}
                        <div className="p-2.5 bg-slate-900/60 border border-white/5 rounded-xl flex flex-col justify-center text-center">
                          <span className="text-xs font-bold text-slate-200">
                            P{period}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono mt-0.5">
                            {getPeriodTimes(period)}
                          </span>
                        </div>

                        {/* Days Slots */}
                        {days.map((day) => {
                          const entry = periodEntries[day];

                          if (entry) {
                            return (
                              <div
                                key={`${day}-${period}`}
                                className={`p-2.5 rounded-xl border text-left flex flex-col justify-between min-h-[60px] transition-colors ${getSubjectBadgeStyle(
                                  entry.subject_type
                                )}`}
                              >
                                <div>
                                  <div className="font-semibold text-xs leading-tight line-clamp-1">
                                    {entry.subject}
                                  </div>
                                  <div className="text-[10px] opacity-75 font-mono mt-0.5">
                                    {entry.subject_code}
                                  </div>
                                </div>

                                <div className="text-[10px] opacity-85 truncate mt-1 flex items-center justify-between">
                                  <span className="truncate">{entry.teacher}</span>
                                  {entry.room && entry.room !== "TBA" && (
                                    <span className="text-[9px] opacity-75 ml-1">
                                      {entry.room}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div
                              key={`${day}-${period}`}
                              className="p-2 border border-dashed border-white/10 rounded-xl bg-transparent flex items-center justify-center text-center min-h-[60px]"
                            >
                              <span className="text-[11px] text-slate-600 font-mono">—</span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Legend Footer */}
            <div className="px-5 py-3 bg-[#0b101b] border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span className="text-slate-500 text-[11px]">Legend:</span>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-indigo-950/50 text-indigo-200 border border-indigo-500/30">
                  Theory
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-purple-950/50 text-purple-200 border border-purple-500/30">
                  Lab
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-950/50 text-emerald-200 border border-emerald-500/30">
                  Practical
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TimetablePreview;
