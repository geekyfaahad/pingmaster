import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import crypto from "crypto";

export async function POST(request: Request) {
    console.log("POST /api/auth/register started");
    try {
        const body = await request.json();
        const { name, email, password } = body;

        if (!name || !email || !password) {
            return NextResponse.json(
                { error: "Name, email, and password are required" },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: "Password must be at least 6 characters" },
                { status: 400 }
            );
        }

        const existingUsers = await query("SELECT * FROM users WHERE email = ?", [email]);

        if (existingUsers.length > 0) {
            return NextResponse.json(
                { error: "A user with this email already exists" },
                { status: 409 }
            );
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const userId = crypto.randomUUID();
        const slug = `${name.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${userId.split("-")[0]}`;

        await query(
            "INSERT INTO users (id, name, email, password, statusSlug, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(3), NOW(3))",
            [userId, name, email, hashedPassword, slug]
        );

        return NextResponse.json(
            {
                message: "User created successfully",
                user: { id: userId, name, email, statusSlug: slug },
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Registration error:", error);
        console.error("Stack trace:", error.stack);
        return NextResponse.json(
            { error: "Something went wrong. Please try again." },
            { status: 500 }
        );
    }
}
