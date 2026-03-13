import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
    console.log("Status API: Received request");
    try {
        const { searchParams } = new URL(request.url);
        const slug = searchParams.get("slug");

        if (!slug) {
            console.warn("Status API: Missing slug");
            return NextResponse.json({ error: "No status page specified" }, { status: 400 });
        }

        console.log(`Status API: Fetching user for slug: ${slug}`);
        // Fetch user from slug
        const users = await query("SELECT id, name FROM users WHERE statusSlug = ? LIMIT 1", [slug]);
        const user = users[0];

        if (!user) {
            console.warn(`Status API: User not found for slug: ${slug}`);
            return NextResponse.json({ error: "Status page not found" }, { status: 404 });
        }

        const userId = user.id;
        console.log(`Status API: Found user ${user.name} (${userId})`);

        console.log(`Status API: Fetching websites for user ${userId}`);
        const websites = await query(
            "SELECT id, name, url FROM websites WHERE userId = ? AND isActive = true ORDER BY name ASC",
            [userId]
        );

        console.log(`Status API: Found ${websites.length} websites. Fetching status history...`);

        // Fetch history sequentially to avoid connection limit issues with the small pool
        const websitesWithHistory = [];
        for (const website of websites) {
            console.log(`Status API: Fetching checks for website: ${website.name} (${website.id})`);
            const results = await query(
                "SELECT id, status, responseTime, statusCode, checkedAt FROM status_checks WHERE websiteId = ? ORDER BY checkedAt DESC LIMIT 30",
                [website.id]
            );
            websitesWithHistory.push({
                ...website,
                statusChecks: results,
            });
        }

        console.log("Status API: Returning successful response");
        return NextResponse.json({
            user: { name: user.name },
            websites: websitesWithHistory
        });
    } catch (error: any) {
        console.error("Status API Error Full Details:", error);
        console.error("Stack trace:", error.stack);
        return NextResponse.json(
            { error: "Failed to fetch status details" },
            { status: 500 }
        );
    }
}
