import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import LoginButton from "@/components/LoginButton";
import SyncButton from "@/components/SyncButton";
import AnalysisSection from "@/components/AnalysisSection";
import { Activity } from "lucide-react";
import { formatDistanceToNow, isToday, isYesterday } from "date-fns";

function getRelativeDate(d: Date) {
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  return formatDistanceToNow(d, { addSuffix: true });
}

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center bg-zinc-950 p-6 min-h-screen text-zinc-100">
        <div className="max-w-2xl text-center space-y-8">
          <div className="flex justify-center">
            <div className="p-4 bg-indigo-500/10 rounded-full">
              <Activity className="w-16 h-16 text-indigo-400" />
            </div>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 pb-2">
            AI Marathon Coach
          </h1>
          <p className="text-xl text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Connect your Strava account, import your running history, and let Google Gemini analyze your progress for your next half or full marathon.
          </p>
          <div className="pt-8 flex flex-col sm:flex-row gap-4 justify-center items-center">
            <LoginButton provider="google" className="px-8 py-4 bg-white text-black font-semibold rounded-2xl hover:bg-zinc-200 transition-all flex items-center gap-3">
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-6 h-6" alt="Google" />
              Continue with Google
            </LoginButton>
            <LoginButton provider="strava" className="px-8 py-4 bg-[#fc4c02] text-white font-semibold rounded-2xl hover:bg-[#e34402] transition-all flex items-center gap-3 shadow-lg shadow-[#fc4c02]/20">
              <img src="https://www.svgrepo.com/show/349514/strava.svg" className="w-6 h-6 invert" alt="Strava" />
              Continue with Strava
            </LoginButton>
          </div>
        </div>
      </main>
    );
  }

  // User is logged in
  const userId = session.user.id;

  // Check if Strava is linked
  const stravaAccount = await prisma.account.findFirst({
    where: { userId, provider: "strava" }
  });

  const runsCount = await prisma.activity.count({ where: { userId } });
  const allRuns = await prisma.activity.findMany({
    where: { userId },
    orderBy: { startDateLocal: 'desc' },
    take: 50,
  });
  const recentRuns = allRuns.slice(0, 5);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-zinc-800 pb-8">
          <div className="flex items-center gap-4">
            <Activity className="w-8 h-8 text-indigo-400" />
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
              Training Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-zinc-400">Hello, {session.user.name || "Runner"}</span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <section className="lg:col-span-1 space-y-8">
            {/* Status Card */}
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl shadow-xl">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                Integration Status
              </h2>

              {!stravaAccount ? (
                <div className="space-y-4">
                  <p className="text-zinc-400 text-sm">Your Strava account is not linked. You cannot import runs until you link it.</p>
                  <LoginButton provider="strava" className="w-full px-4 py-3 bg-[#fc4c02] text-white rounded-xl font-bold hover:bg-[#e34402] transition">
                    Link Strava Account
                  </LoginButton>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                    <span className="text-zinc-400">Total Runs Synced</span>
                    <span className="text-2xl font-bold text-white">{runsCount}</span>
                  </div>
                  <SyncButton />
                </div>
              )}
            </div>

            {/* Recent Runs */}
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl shadow-xl">
              <h2 className="text-xl font-semibold mb-6">Recent Activity</h2>
              <div className="space-y-4">
                {recentRuns.length === 0 ? (
                  <p className="text-zinc-500 text-sm italic">No runs available. Sync with Strava to view your history.</p>
                ) : (
                  recentRuns.map(run => (
                    <div key={run.id} className="p-4 bg-zinc-800/50 rounded-2xl flex justify-between items-center">
                      <div>
                        <p className="font-medium text-white">{run.name}</p>
                        <p className="text-xs text-zinc-400">
                          {new Date(run.startDateLocal).toLocaleDateString()} • {getRelativeDate(new Date(run.startDateLocal))}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-indigo-400">{(run.distance * 0.000621371).toFixed(2)} mi</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          <section className="lg:col-span-2 space-y-8">
            <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl shadow-xl min-h-[400px]">
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-2">AI Performance Analysis</h2>
                <p className="text-zinc-400">Generate a comprehensive evaluation of your training volume, pacing, and long run progress using Gemini.</p>
              </div>
              <AnalysisSection runs={allRuns} />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
