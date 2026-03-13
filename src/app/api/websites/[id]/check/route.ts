import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { query } from "@/lib/db";
import { checkWebsite } from "@/lib/monitor";
import crypto from "crypto";

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const websites = await query(
            "SELECT * FROM websites WHERE id = ? AND userId = ? LIMIT 1",
            [id, session.user.id]
        );
        const website = websites[0];

        if (!website) {
            return NextResponse.json(
                { error: "Website not found" },
                { status: 404 }
            );
        }

        const result = await checkWebsite(website.url);
        const checkId = crypto.randomUUID();

        await query(
            "INSERT INTO status_checks (id, status, responseTime, statusCode, errorMessage, checkedAt, websiteId) VALUES (?, ?, ?, ?, ?, NOW(3), ?)",
            [checkId, result.status, result.responseTime, result.statusCode, result.errorMessage, id]
        );

        const statusCheck = {
            id: checkId,
            status: result.status,
            responseTime: result.responseTime,
            statusCode: result.statusCode,
            errorMessage: result.errorMessage,
            checkedAt: new Date(),
            websiteId: id,
        };

        return NextResponse.json(statusCheck);
    } catch (error) {
        console.error("Error checking website:", error);
        return NextResponse.json(
            { error: "Failed to check website" },
            { status: 500 }
        );
    }
}
