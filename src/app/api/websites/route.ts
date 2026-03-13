import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { query } from "@/lib/db";
import crypto from "crypto";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch websites with the latest status check
        const websites = await query(
            "SELECT * FROM websites WHERE userId = ? ORDER BY createdAt DESC",
            [session.user.id]
        );

        // For each website, fetch the latest status check
        const websitesWithStatus = await Promise.all(
            websites.map(async (website: any) => {
                const checks = await query(
                    "SELECT * FROM status_checks WHERE websiteId = ? ORDER BY checkedAt DESC LIMIT 1",
                    [website.id]
                );
                return {
                    ...website,
                    statusChecks: checks,
                };
            })
        );

        return NextResponse.json(websitesWithStatus);
    } catch (error) {
        console.error("Error fetching websites:", error);
        return NextResponse.json(
            { error: "Failed to fetch websites" },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { name, url, checkInterval } = body;

        if (!name || !url) {
            return NextResponse.json(
                { error: "Name and URL are required" },
                { status: 400 }
            );
        }

        // Validate URL
        try {
            new URL(url);
        } catch {
            return NextResponse.json(
                { error: "Please enter a valid URL (include http:// or https://)" },
                { status: 400 }
            );
        }

        const websiteId = crypto.randomUUID();
        const interval = checkInterval || 5;

        await query(
            "INSERT INTO websites (id, name, url, checkInterval, isActive, createdAt, updatedAt, userId) VALUES (?, ?, ?, ?, ?, NOW(3), NOW(3), ?)",
            [websiteId, name, url, interval, true, session.user.id]
        );

        const website = {
            id: websiteId,
            name,
            url,
            checkInterval: interval,
            isActive: true,
            userId: session.user.id,
        };

        return NextResponse.json(website, { status: 201 });
    } catch (error) {
        console.error("Error creating website:", error);
        return NextResponse.json(
            { error: "Failed to create website" },
            { status: 500 }
        );
    }
}
