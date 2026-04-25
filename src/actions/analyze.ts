"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { GoogleGenAI } from "@google/genai";

export async function generateTrainingAnalysis(runIds?: string[]) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            throw new Error("Unauthorized: Please log in first.");
        }

        const userId = session.user.id;

        // Fetch the user's activities from the database, sorted by date (newest first)
        const whereClause: any = { userId };
        if (runIds && runIds.length > 0) {
            whereClause.id = { in: runIds };
        }

        const activities = await prisma.activity.findMany({
            where: whereClause,
            orderBy: { startDateLocal: 'desc' },
            take: 100,
        });

        if (activities.length === 0) {
            return { success: false, error: "No running data found. Please sync with Strava first." };
        }

        // Prepare data for the prompt
        const runsData = activities.map(run => {
            const distanceMiles = run.distance * 0.000621371;
            const distanceStr = distanceMiles.toFixed(2);

            let paceStr = "N/A";
            if (distanceMiles > 0) {
                const paceSecondsPerMile = run.movingTime / distanceMiles;
                const paceMinutes = Math.floor(paceSecondsPerMile / 60);
                const paceSeconds = Math.floor(paceSecondsPerMile % 60).toString().padStart(2, '0');
                paceStr = `${paceMinutes}:${paceSeconds}/mi`;
            }

            const durationMinutes = Math.floor(run.movingTime / 60);

            return `Date: ${run.startDateLocal.toISOString().split('T')[0]}, Distance: ${distanceStr} mi, Duration: ${durationMinutes} min, Avg Pace: ${paceStr}`;
        }).reverse().join('\n'); // reverse to chronological order

        const prompt = `
You are an elite marathon and half-marathon running coach. I am providing you with my recent running history.

Here is the data (chronological order):
${runsData}

Please analyze my training progress. Address the following explicitly:
1. **Summary of Training**: Briefly summarize my total mileage, frequency, and consistency.
2. **Long Run Progress**: Evaluate my longest runs. Am I building endurance properly?
3. **Half Marathon Readiness**: Based on my current mileage and long runs, how prepared am I for a half marathon? What should I focus on next?
4. **Full Marathon Readiness**: How prepared am I for a full marathon? What are the biggest gaps in my training for a full marathon?
5. **Actionable Advice**: Provide 3-4 bullet points of concrete advice for the next 2-4 weeks of training.

Format your response in clean markdown using standard headings (##, ###) and bullet points. Be encouraging but realistic and honest.
`;

        // Initialize Gemini API
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return { success: true, analysis: response.text };

    } catch (error: any) {
        console.error("AI Analysis error:", error);
        return { success: false, error: error.message || "Failed to generate analysis." };
    }
}
