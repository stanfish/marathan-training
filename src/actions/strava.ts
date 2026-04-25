"use server"

import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"

const STRAVA_API_URL = "https://www.strava.com/api/v3"

export async function syncStravaActivities() {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            throw new Error("Unauthorized: Please log in first.")
        }

        const userId = session.user.id

        let stravaAccount = await prisma.account.findFirst({
            where: {
                userId,
                provider: "strava",
            },
        })

        if (!stravaAccount || !stravaAccount.access_token) {
            throw new Error("No connected Strava account found. Please connect your Strava account.")
        }

        // Refresh token if expired
        if (stravaAccount.expires_at && Math.floor(Date.now() / 1000) >= stravaAccount.expires_at) {
            console.log("Strava token expired, refreshing...");
            const refreshResponse = await fetch("https://www.strava.com/api/v3/oauth/token", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({
                    client_id: process.env.STRAVA_CLIENT_ID as string,
                    client_secret: process.env.STRAVA_CLIENT_SECRET as string,
                    grant_type: "refresh_token",
                    refresh_token: stravaAccount.refresh_token as string,
                }),
            });
            if (refreshResponse.ok) {
                const tokenData = await refreshResponse.json();
                stravaAccount = await prisma.account.update({
                    where: { id: stravaAccount.id },
                    data: {
                        access_token: tokenData.access_token,
                        refresh_token: tokenData.refresh_token,
                        expires_at: tokenData.expires_at,
                    }
                });
            } else {
                throw new Error("Strava token expired and could not be refreshed. Please log out and link your account again.");
            }
        }

        // Fetch activities from Strava
        const response = await fetch(`${STRAVA_API_URL}/athlete/activities?per_page=50`, {
            headers: {
                Authorization: `Bearer ${stravaAccount.access_token}`,
            },
            cache: "no-store",
        })

        if (!response.ok) {
            const errorText = await response.text()
            console.error("Strava API error:", errorText)
            throw new Error(`Failed to fetch Strava activities. Status: ${response.status}`)
        }

        const activities = await response.json()

        let newCount = 0

        // Store activities in the database
        for (const activity of activities) {
            // We only care about runs
            if (activity.type !== "Run" && activity.sport_type !== "Run") {
                continue
            }

            await prisma.activity.upsert({
                where: { stravaId: activity.id.toString() },
                update: {
                    name: activity.name,
                    distance: activity.distance,
                    movingTime: activity.moving_time,
                    elapsedTime: activity.elapsed_time,
                    totalElevationGain: activity.total_elevation_gain,
                    averageSpeed: activity.average_speed,
                    maxSpeed: activity.max_speed,
                    averageHeartrate: activity.has_heartrate ? activity.average_heartrate : null,
                },
                create: {
                    userId,
                    stravaId: activity.id.toString(),
                    name: activity.name,
                    distance: activity.distance,
                    movingTime: activity.moving_time,
                    elapsedTime: activity.elapsed_time,
                    totalElevationGain: activity.total_elevation_gain,
                    type: "Run",
                    startDate: new Date(activity.start_date),
                    startDateLocal: new Date(activity.start_date_local),
                    averageSpeed: activity.average_speed,
                    maxSpeed: activity.max_speed,
                    averageHeartrate: activity.has_heartrate ? activity.average_heartrate : null,
                },
            })
            newCount++
        }

        revalidatePath("/")

        return { success: true, message: `Successfully synced ${newCount} runs from Strava.` }
    } catch (error: any) {
        console.error("Sync error:", error)
        return { success: false, error: error.message || "Failed to sync activities." }
    }
}
