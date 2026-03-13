"use client";

import { useEffect, useState, useCallback, use } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import {
    Activity,
    CheckCircle2,
    XCircle,
    RefreshCw,
    Globe,
    Clock,
    Loader2,
    ArrowUp,
    ArrowDown,
} from "lucide-react";

interface StatusCheck {
    id: string;
    status: string;
    responseTime: number | null;
    statusCode: number | null;
    checkedAt: string;
}

interface Website {
    id: string;
    name: string;
    url: string;
    statusChecks: StatusCheck[];
}

interface StatusData {
    user: { name: string };
    websites: Website[];
}

export default function StatusSlugPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const [data, setData] = useState<StatusData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fetchStatus = useCallback(async () => {
        try {
            const response = await fetch(`/api/status?slug=${slug}`);
            if (response.ok) {
                const data = await response.json();
                setData(data);
                setLastUpdated(new Date());
            } else if (response.status === 404) {
                setError("Status page not found");
            } else {
                setError("Failed to fetch status");
            }
        } catch {
            setError("Something went wrong");
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [slug]);

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 30000);
        return () => clearInterval(interval);
    }, [fetchStatus]);

    const handleRefresh = () => {
        setIsRefreshing(true);
        fetchStatus();
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-[#1588D0]" />
                    <p className="text-muted-foreground">Loading status page...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4 text-center">
                <Globe className="h-16 w-16 text-muted-foreground mb-2" />
                <h1 className="text-3xl font-bold">{error}</h1>
                <p className="text-muted-foreground max-w-md">
                    Check the URL or ask the owner for the correct status page link.
                </p>
                <Button asChild className="bg-[#1588D0] hover:bg-[#1588D0]/90">
                    <Link href="/">Back to Home</Link>
                </Button>
            </div>
        );
    }

    const websites = data?.websites || [];
    const totalSites = websites.length;
    const sitesUp = websites.filter(
        (w) => w.statusChecks[0]?.status === "UP"
    ).length;
    const sitesDown = totalSites - sitesUp;
    const allUp = sitesDown === 0 && totalSites > 0;

    return (
        <div className="min-h-screen">
            {/* Header */}
            <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="relative">
                            <Activity className="h-6 w-6 text-[#1588D0]" />
                            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#47E85D] pulse-green" />
                        </div>
                        <span className="text-lg font-bold tracking-tight">
                            Ping<span className="text-[#1588D0]">Master</span>
                        </span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="gap-2"
                        >
                            <RefreshCw
                                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                            />
                            Refresh
                        </Button>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                {/* User Heading */}
                <div className="mb-8 p-6 bg-muted/30 rounded-2xl border border-border/50">
                    <div className="flex items-center gap-3">
                        <h2 className="text-xl font-semibold opacity-80">Public Status Page:</h2>
                        <h1 className="text-2xl font-black text-[#1588D0]">{data?.user.name}</h1>
                    </div>
                </div>

                {/* Overall Status Banner */}
                <div
                    className={`rounded-2xl p-6 mb-8 ${allUp
                        ? "bg-gradient-to-r from-[#47E85D]/10 to-[#1588D0]/10 border border-[#47E85D]/20"
                        : totalSites === 0
                            ? "bg-muted/30 border border-border"
                            : "bg-gradient-to-r from-destructive/10 to-orange-500/10 border border-destructive/20"
                        }`}
                >
                    <div className="flex items-center gap-4">
                        {allUp ? (
                            <div className="w-14 h-14 rounded-2xl bg-[#47E85D]/20 flex items-center justify-center">
                                <CheckCircle2 className="h-7 w-7 text-[#47E85D]" />
                            </div>
                        ) : totalSites === 0 ? (
                            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
                                <Globe className="h-7 w-7 text-muted-foreground" />
                            </div>
                        ) : (
                            <div className="w-14 h-14 rounded-2xl bg-destructive/20 flex items-center justify-center">
                                <XCircle className="h-7 w-7 text-destructive" />
                            </div>
                        )}
                        <div>
                            <h1 className="text-2xl font-bold">
                                {allUp
                                    ? "All Systems Operational"
                                    : totalSites === 0
                                        ? "No Websites Monitored"
                                        : `${sitesDown} System${sitesDown > 1 ? "s" : ""} Down`}
                            </h1>
                            <p className="text-muted-foreground">
                                {totalSites > 0
                                    ? `${sitesUp} of ${totalSites} services running normally`
                                    : "No websites are currently listed on this status page."}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Website Status List */}
                <div className="space-y-3">
                    {websites.map((website) => {
                        const lastCheck = website.statusChecks[0];
                        const isUp = lastCheck?.status === "UP";
                        const upChecks = website.statusChecks.filter(
                            (c) => c.status === "UP"
                        ).length;
                        const uptimePercent =
                            website.statusChecks.length > 0
                                ? Math.round(
                                    (upChecks / website.statusChecks.length) * 100
                                )
                                : 0;

                        return (
                            <Card
                                key={website.id}
                                className="border-border/50 hover:border-[#1588D0]/20 transition-all overflow-hidden"
                            >
                                <CardContent className="p-5">
                                    <div className="flex flex-col gap-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`w-3 h-3 rounded-full shrink-0 ${lastCheck
                                                        ? isUp
                                                            ? "bg-[#47E85D] pulse-green"
                                                            : "bg-destructive pulse-red"
                                                        : "bg-muted-foreground"
                                                        }`}
                                                />
                                                <div>
                                                    <h3 className="font-semibold">{website.name}</h3>
                                                    <p className="text-xs text-muted-foreground">
                                                        {website.url}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {lastCheck && (
                                                    <>
                                                        <Badge
                                                            variant={isUp ? "default" : "destructive"}
                                                            className={
                                                                isUp
                                                                    ? "bg-[#47E85D]/10 text-[#47E85D] border-[#47E85D]/20 shadow-none"
                                                                    : "shadow-none"
                                                            }
                                                        >
                                                            {lastCheck.status}
                                                        </Badge>
                                                        <div className="text-right hidden sm:block">
                                                            <p className="text-sm font-medium">
                                                                {lastCheck.responseTime}ms
                                                            </p>
                                                            <p className="text-xs text-muted-foreground font-mono">
                                                                {uptimePercent}%
                                                            </p>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* Mini status bar */}
                                        {website.statusChecks.length > 0 && (
                                            <div className="flex gap-0.5">
                                                {website.statusChecks
                                                    .slice()
                                                    .reverse()
                                                    .map((check) => (
                                                        <div
                                                            key={check.id}
                                                            className={`flex-1 h-8 rounded-sm transition-colors ${check.status === "UP"
                                                                ? "bg-[#47E85D]/70 hover:bg-[#47E85D]"
                                                                : "bg-destructive/70 hover:bg-destructive"
                                                                }`}
                                                            title={`${check.status} — ${check.responseTime
                                                                ? `${check.responseTime}ms`
                                                                : "N/A"
                                                                } — ${new Date(
                                                                    check.checkedAt
                                                                ).toLocaleString()}`}
                                                        />
                                                    ))}
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}

                    {websites.length === 0 && !error && (
                        <Card className="border-border/50">
                            <CardContent className="flex flex-col items-center justify-center py-16">
                                <Globe className="h-12 w-12 text-muted-foreground mb-4" />
                                <h3 className="text-lg font-semibold mb-2">
                                    Privacy Settings
                                </h3>
                                <p className="text-muted-foreground text-center max-w-sm">
                                    The user hasn't added any websites to their public status page yet.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Last updated */}
                {lastUpdated && (
                    <div className="text-center mt-8 text-xs text-muted-foreground">
                        Last updated: {lastUpdated.toLocaleTimeString()} · Auto-refreshes
                        every 30s
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="border-t border-border/50 py-8 mt-12 bg-muted/10">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Activity className="h-5 w-5 text-[#1588D0]" />
                        <span className="text-lg font-bold">
                            Ping<span className="text-[#1588D0]">Master</span>
                        </span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        <p className="text-xs text-muted-foreground">
                            Generated by PingMaster Status Page
                        </p>
                        <p className="text-[10px] text-muted-foreground opacity-50">
                            &copy; 2026 PingMaster. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
