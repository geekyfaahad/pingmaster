import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { query } from "@/lib/db";

export async function GET(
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

        const checks = await query(
            "SELECT * FROM status_checks WHERE websiteId = ? ORDER BY checkedAt DESC LIMIT 50",
            [id]
        );

        return NextResponse.json({
            ...website,
            statusChecks: checks,
        });
    } catch (error) {
        console.error("Error fetching website:", error);
        return NextResponse.json(
            { error: "Failed to fetch website" },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { name, url, checkInterval, isActive } = body;

        const websites = await query(
            "SELECT * FROM websites WHERE id = ? AND userId = ? LIMIT 1",
            [id, session.user.id]
        );

        if (websites.length === 0) {
            return NextResponse.json(
                { error: "Website not found" },
                { status: 404 }
            );
        }

        await query(
            `UPDATE websites SET 
                name = COALESCE(?, name),
                url = COALESCE(?, url),
                checkInterval = COALESCE(?, checkInterval),
                isActive = COALESCE(?, isActive),
                updatedAt = NOW(3)
            WHERE id = ?`,
            [name, url, checkInterval, isActive, id]
        );

        const updatedWebsites = await query("SELECT * FROM websites WHERE id = ?", [id]);
        return NextResponse.json(updatedWebsites[0]);
    } catch (error) {
        console.error("Error updating website:", error);
        return NextResponse.json(
            { error: "Failed to update website" },
            { status: 500 }
        );
    }
}

export async function DELETE(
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

        if (websites.length === 0) {
            return NextResponse.json(
                { error: "Website not found" },
                { status: 404 }
            );
        }

        await query("DELETE FROM websites WHERE id = ?", [id]);

        return NextResponse.json({ message: "Website deleted successfully" });
    } catch (error) {
        console.error("Error deleting website:", error);
        return NextResponse.json(
            { error: "Failed to delete website" },
            { status: 500 }
        );
    }
}
