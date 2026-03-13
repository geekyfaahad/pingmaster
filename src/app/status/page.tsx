"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { Activity, Globe, Search, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function PublicStatusHome() {
    const [slug, setSlug] = useState("");
    const router = useRouter();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (slug.trim()) {
            router.push(`/status/${slug.trim().toLowerCase()}`);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <Activity className="h-6 w-6 text-[#1588D0]" />
                        <span className="text-lg font-bold tracking-tight">
                            Ping<span className="text-[#1588D0]">Master</span>
                        </span>
                    </Link>
                    <ThemeToggle />
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 sm:px-6 py-20 flex flex-col items-center">
                <div className="w-20 h-20 rounded-3xl bg-[#1588D0]/10 flex items-center justify-center mb-8 animate-in fade-in zoom-in duration-500">
                    <Globe className="h-10 w-10 text-[#1588D0]" />
                </div>

                <h1 className="text-4xl sm:text-5xl font-black text-center mb-4 tracking-tight">
                    Find a <span className="text-[#1588D0]">Status Page</span>
                </h1>
                <p className="text-muted-foreground text-center text-lg max-w-lg mb-12">
                    Enter the unique identifier of the status page you want to view.
                </p>

                <Card className="w-full max-w-md border-border/50 shadow-2xl shadow-[#1588D0]/5">
                    <CardContent className="p-6">
                        <form onSubmit={handleSearch} className="space-y-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="e.g. faahad-bhat-1614cb91"
                                    className="pl-10 h-12 bg-muted/30 border-border/50 focus:border-[#1588D0] transition-all"
                                    value={slug}
                                    onChange={(e) => setSlug(e.target.value)}
                                />
                            </div>
                            <Button type="submit" className="w-full h-12 bg-[#1588D0] hover:bg-[#1276b5] text-white gap-2 font-bold transition-all">
                                View Status Page
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="mt-12 text-center text-sm text-muted-foreground">
                    <p>Want your own status page? <Link href="/register" className="text-[#1588D0] hover:underline font-semibold">Get started for free</Link></p>
                </div>
            </main>
        </div>
    );
}
