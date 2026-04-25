"use client";

import { useState, useTransition } from "react";
import { generateTrainingAnalysis } from "@/actions/analyze";
import ReactMarkdown from "react-markdown";

export default function AnalyzeButton() {
    const [isPending, startTransition] = useTransition();
    const [analysis, setAnalysis] = useState("");
    const [error, setError] = useState("");

    const handleAnalyze = () => {
        startTransition(async () => {
            setAnalysis("");
            setError("");
            const result = await generateTrainingAnalysis();
            if (result.success && result.analysis) {
                setAnalysis(result.analysis);
            } else {
                setError(result.error || "Generation failed");
            }
        });
    };

    return (
        <div className="flex flex-col gap-6 w-full">
            <button
                onClick={handleAnalyze}
                disabled={isPending}
                className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-75"
            >
                {isPending ? "Analyzing Traning Data..." : "Generate AI Analysis"}
            </button>

            {error && <p className="text-red-500 p-4 bg-red-50 rounded-lg">{error}</p>}

            {analysis && (
                <div className="prose prose-p:text-gray-200 prose-headings:text-white prose-strong:text-indigo-300 prose-li:text-gray-200 max-w-none bg-neutral-900 border border-neutral-800 p-8 rounded-2xl shadow-2xl">
                    <ReactMarkdown>{analysis}</ReactMarkdown>
                </div>
            )}
        </div>
    );
}
