"use client";

import { useState, useTransition } from "react";
import { syncStravaActivities } from "@/actions/strava";

export default function SyncButton() {
    const [isPending, startTransition] = useTransition();
    const [message, setMessage] = useState("");

    const handleSync = () => {
        startTransition(async () => {
            setMessage("Syncing runs...");
            const result = await syncStravaActivities();
            setMessage(result.message || result.error || "");
        });
    };

    return (
        <div className="flex flex-col items-start gap-2">
            <button
                onClick={handleSync}
                disabled={isPending}
                className="px-6 py-2 bg-[#fc4c02] text-white rounded-lg font-bold hover:bg-[#e34402] transition disabled:opacity-50"
            >
                {isPending ? "Syncing..." : "Sync Strava Runs"}
            </button>
            {message && <p className="text-sm font-medium text-gray-700 bg-white/10 px-3 py-1 rounded">{message}</p>}
        </div>
    );
}
