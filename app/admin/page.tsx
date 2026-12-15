import {
  Users,
  FileText,
  Clock3,
  UserCheck,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  ChevronRight,
  CircleCheck,
  FilePlus,
  LogIn,
  Settings,
} from "lucide-react";

const statistics = [
  {
    title: "Total Users",
    value: "128",
    change: "+12%",
    positive: true,
    description: "Compared to last month",
    icon: Users,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    title: "Active Users",
    value: "116",
    change: "+8%",
    positive: true,
    description: "Compared to last month",
    icon: UserCheck,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
  {
    title: "Total SPAJ",
    value: "245",
    change: "+15%",
    positive: true,
    description: "Compared to last month",
    icon: FileText,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
  },
  {
    title: "Pending Approval",
    value: "18",
    change: "-5%",
    positive: true,
    description: "Compared to last month",
    icon: Clock3,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
  },
];

const activities = [
  {
    title: "New user registered",
    detail: "Andi Pratama - Marketing",
    time: "10 minutes ago",
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "SPAJ submitted",
    detail: "SPAJ-2026-00125",
    time: "35 minutes ago",
    icon: FilePlus,
    color: "bg-violet-50 text-violet-600",
  },
  {
    title: "Approval completed",
    detail: "SPAJ-2026-00120",
    time: "1 hour ago",
    icon: CircleCheck,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "System configuration updated",
    detail: "User permission updated",
    time: "2 hours ago",
    icon: Settings,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "User login",
    detail: "Budi Santoso",
    time: "3 hours ago",
    icon: LogIn,
    color: "bg-slate-100 text-slate-600",
  },
];

const chartData = [
  { month: "Jul", value: 42 },
  { month: "Aug", value: 58 },
  { month: "Sep", value: 48 },
  { month: "Oct", value: 75 },
  { month: "Nov", value: 65 },
  { month: "Dec", value: 90 },
];

export default function AdminDashboard() {
  return (
    <div className="max-w-[1600px] mx-auto space-y-6">

      {/* Welcome */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Welcome back, Administrator. Here is your system overview.
          </p>
        </div>

        <div className="text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-4 py-2.5 w-fit">
          <span className="font-semibold text-slate-700">
            December 2026
          </span>
          <span className="mx-2 text-slate-300">|</span>
          System Overview
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statistics.map((item) => {
          const Icon = item.icon;
          const ChangeIcon = item.positive
            ? ArrowUpRight
            : ArrowDownRight;

          return (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.iconBg}`}>
                  <Icon size={21} className={item.iconColor} />
                </div>

                <span className={`text-xs font-semibold flex items-center gap-1 ${
                  item.positive ? "text-emerald-600" : "text-red-500"
                }`}>
                  <ChangeIcon size={15} />
                  {item.change}
                </span>
              </div>

              <div className="mt-5">
                <p className="text-sm text-slate-500">
                  {item.title}
                </p>
                <h2 className="text-2xl font-bold text-slate-800 mt-1">
                  {item.value}
                </h2>
                <p className="text-[11px] text-slate-400 mt-2">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Chart and Quick Summary */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Activity Chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-800">
                Application Activity
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Monthly submission overview
              </p>
            </div>

            <select
              defaultValue="2026"
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none text-slate-600"
            >
              <option value="2026">Year 2026</option>
              <option value="2025">Year 2025</option>
            </select>
          </div>

          <div className="mt-8 flex items-end justify-between gap-3 h-[190px]">
            {chartData.map((item) => (
              <div
                key={item.month}
                className="flex-1 flex flex-col items-center justify-end h-full gap-3"
              >
                <span className="text-[10px] text-slate-500 font-medium">
                  {item.value}
                </span>

                <div className="w-full max-w-[48px] flex-1 flex items-end">
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-[#1D527D] to-[#5DA7D1] hover:from-[#286C91] hover:to-[#83BCE0] transition-all"
                    style={{ height: `${item.value}%` }}
                  />
                </div>

                <span className="text-[11px] text-slate-400">
                  {item.month}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Summary */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
          <h3 className="font-bold text-slate-800">
            System Summary
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Current application status
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500">Approved SPAJ</span>
                <span className="font-semibold text-slate-700">172</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-[70%] bg-emerald-500 rounded-full" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500">In Progress</span>
                <span className="font-semibold text-slate-700">55</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-[22%] bg-blue-500 rounded-full" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500">Pending</span>
                <span className="font-semibold text-slate-700">18</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-[8%] bg-amber-500 rounded-full" />
              </div>
            </div>
          </div>

          <div className="mt-7 p-4 rounded-xl bg-blue-50/80 border border-blue-100">
            <div className="flex items-center gap-2 text-[#24577D]">
              <Activity size={17} />
              <span className="text-xs font-bold">
                System Status
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-700 mt-2">
              All systems operational
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Application is running normally.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 md:p-6 flex items-center justify-between border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-800">
              Recent Activity
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Latest activities in CLX application
            </p>
          </div>

          <button className="flex items-center gap-1 text-xs font-semibold text-[#286C91] hover:text-[#173B5C]">
            View All
            <ChevronRight size={15} />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {activities.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={index}
                className="flex items-center gap-3 md:gap-4 px-5 md:px-6 py-4 hover:bg-slate-50/70 transition"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                  <Icon size={18} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-1 truncate">
                    {item.detail}
                  </p>
                </div>

                <span className="text-[10px] md:text-xs text-slate-400 whitespace-nowrap">
                  {item.time}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <p className="text-[11px] text-slate-400 text-right">
        Last updated: 14 December 2026
      </p>
    </div>
  );
}