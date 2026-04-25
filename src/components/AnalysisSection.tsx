"use client";

import { useState, useTransition } from "react";
import { generateTrainingAnalysis } from "@/actions/analyze";
import ReactMarkdown from "react-markdown";
import { formatDistanceToNow, isToday, isYesterday } from "date-fns";

function getRelativeDate(d: Date) {
    if (isToday(d)) return "Today";
    if (isYesterday(d)) return "Yesterday";
    return formatDistanceToNow(d, { addSuffix: true });
}

type Run = {
    id: string;
    name: string;
    distance: number;
    startDateLocal: Date;
};

export default function AnalysisSection({ runs }: { runs: Run[] }) {
    const [isPending, startTransition] = useTransition();
    const [analysis, setAnalysis] = useState("");
    const [error, setError] = useState("");
    const [selectedRuns, setSelectedRuns] = useState<Set<string>>(new Set());

    const toggleRun = (id: string) => {
        setSelectedRuns(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const selectPastYear = () => {
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
        const recentRunIds = runs
            .filter(r => new Date(r.startDateLocal) >= oneYearAgo)
            .map(r => r.id);
        setSelectedRuns(new Set(recentRunIds));
    };

    const handleAnalyze = () => {
        startTransition(async () => {
            setAnalysis("");
            setError("");

            const runIds = Array.from(selectedRuns);
            const result = await generateTrainingAnalysis(runIds);

            if (result.success && result.analysis) {
                setAnalysis(result.analysis);
            } else {
                setError(result.error || "Generation failed");
            }
        });
    };

    return (
        <div className="flex flex-col gap-6 w-full">
            {runs.length > 0 && (
                <div className="bg-zinc-800/50 p-4 rounded-2xl max-h-80 overflow-y-auto space-y-2 border border-zinc-700 custom-scrollbar">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 px-2">
                        <p className="text-zinc-400 text-sm font-medium">Select specific runs to analyze:</p>
                        <button
                            type="button"
                            onClick={selectPastYear}
                            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg transition shrink-0"
                        >
                            Select Past Year
                        </button>
                    </div>
                    {runs.map(run => (
                        <label key={run.id} className="flex items-center gap-4 p-3 bg-zinc-900 rounded-xl cursor-pointer hover:bg-zinc-800 transition">
                            <input
                                type="checkbox"
                                checked={selectedRuns.has(run.id)}
                                onChange={() => toggleRun(run.id)}
                                className="w-5 h-5 rounded border-zinc-700 text-indigo-500 focus:ring-indigo-500 bg-zinc-950"
                            />
                            <div className="flex-1">
                                <p className="font-medium text-white line-clamp-1">{run.name}</p>
                                <div className="flex justify-between text-xs text-zinc-400 mt-1">
                                    <span>{new Date(run.startDateLocal).toLocaleDateString()} • {getRelativeDate(new Date(run.startDateLocal))}</span>
                                    <span className="font-bold text-indigo-400">{(run.distance * 0.000621371).toFixed(2)} mi</span>
                                </div>
                            </div>
                        </label>
                    ))}
                </div>
            )}

            <button
                onClick={handleAnalyze}
                disabled={isPending}
                className="w-full px-8 py-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-75"
            >
                {isPending ? "Analyzing Traning Data..." : (selectedRuns.size > 0 ? `Analyze ${selectedRuns.size} Selected Runs` : "Generate AI Analysis for All Runs")}
            </button>

            {error && <p className="text-red-500 p-4 bg-red-50 rounded-lg">{error}</p>}

            {analysis && (
                <div className="prose prose-p:text-gray-200 prose-headings:text-white prose-strong:text-indigo-300 prose-li:text-gray-200 max-w-none bg-neutral-900 border border-neutral-800 p-8 rounded-2xl shadow-2xl mt-4">
                    <ReactMarkdown>{analysis}</ReactMarkdown>
                </div>
            )}
        </div>
    );
}
