import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { checkWebsite } from "@/lib/monitor";
import crypto from "crypto";

export async function GET() {
    try {
        const websites = await query("SELECT * FROM websites WHERE isActive = true");
        const results = [];

        for (const website of websites) {
            const result = await checkWebsite(website.url);
            const checkId = crypto.randomUUID();

            await query(
                "INSERT INTO status_checks (id, status, responseTime, statusCode, errorMessage, checkedAt, websiteId) VALUES (?, ?, ?, ?, ?, NOW(3), ?)",
                [checkId, result.status, result.responseTime, result.statusCode, result.errorMessage, website.id]
            );

            results.push({
                website: website.name,
                url: website.url,
                ...result,
                checkId: checkId,
            });
        }

        return NextResponse.json({
            message: `Checked ${results.length} websites`,
            results,
        });
    } catch (error) {
        console.error("Cron check error:", error);
        return NextResponse.json(
            { error: "Failed to run status checks" },
            { status: 500 }
        );
    }
}
