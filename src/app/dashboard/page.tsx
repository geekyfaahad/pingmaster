"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
    Globe,
    ArrowUp,
    ArrowDown,
    Clock,
    Plus,
    RefreshCw,
    Activity,
    Loader2,
} from "lucide-react";
import { toast } from "sonner";

import { useSession } from "next-auth/react";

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
    isActive: boolean;
    createdAt: string;
    statusChecks: StatusCheck[];
}

export default function DashboardPage() {
    const { data: session } = useSession();
    const [websites, setWebsites] = useState<Website[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const fetchWebsites = useCallback(async () => {
        try {
            const response = await fetch("/api/websites");
            if (response.ok) {
                const data = await response.json();
                setWebsites(data);
            }
        } catch {
            toast.error("Failed to fetch websites");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchWebsites();
    }, [fetchWebsites]);

    const handleRefreshAll = async () => {
        setIsRefreshing(true);
        try {
            for (const website of websites) {
                await fetch(`/api/websites/${website.id}/check`, { method: "POST" });
            }
            await fetchWebsites();
            toast.success("All websites checked!");
        } catch {
            toast.error("Failed to check websites");
        } finally {
            setIsRefreshing(false);
        }
    };

    const copyPublicLink = () => {
        const slug = (session?.user as any)?.statusSlug;
        if (!slug) return;
        const url = `${window.location.origin}/status/${slug}`;
        navigator.clipboard.writeText(url);
        toast.success("Public status link copied!");
    };

    const sitesUp = websites.filter(
        (w) => w.statusChecks[0]?.status === "UP"
    ).length;
    const sitesDown = websites.filter(
        (w) => w.statusChecks[0]?.status === "DOWN"
    ).length;
    const avgResponseTime =
        websites.length > 0
            ? Math.round(
                websites.reduce(
                    (sum, w) => sum + (w.statusChecks[0]?.responseTime || 0),
                    0
                ) / websites.length
            )
            : 0;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[50vh]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-[#1588D0]" />
                    <p className="text-muted-foreground">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    const statusSlug = (session?.user as any)?.statusSlug;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground mt-1">
                        Monitor your websites in real-time
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    {statusSlug && (
                        <div className="flex items-center gap-2">
                            <Link href={`/status/${statusSlug}`} target="_blank">
                                <Button variant="outline" size="sm" className="gap-2 border-[#1588D0]/30 hover:border-[#1588D0]">
                                    <Globe className="h-4 w-4 text-[#1588D0]" />
                                    Public Page
                                </Button>
                            </Link>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={copyPublicLink}
                                className="h-9 w-9 p-0"
                            >
                                <Plus className="h-4 w-4 rotate-45" />
                                <span className="sr-only">Copy Public URL</span>
                            </Button>
                        </div>
                    )}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRefreshAll}
                        disabled={isRefreshing || websites.length === 0}
                        className="gap-2"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
                        />
                        Check All
                    </Button>
                    <Link href="/dashboard/websites/new">
                        <Button size="sm" className="bg-[#1588D0] hover:bg-[#1276b5] text-white gap-2">
                            <Plus className="h-4 w-4" />
                            Add Website
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-border/50 hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Websites
                        </CardTitle>
                        <Globe className="h-4 w-4 text-[#1588D0]" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{websites.length}</p>
                    </CardContent>
                </Card>
                <Card className="border-border/50 hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Sites Up
                        </CardTitle>
                        <ArrowUp className="h-4 w-4 text-[#47E85D]" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-[#47E85D]">{sitesUp}</p>
                    </CardContent>
                </Card>
                <Card className="border-border/50 hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Sites Down
                        </CardTitle>
                        <ArrowDown className="h-4 w-4 text-destructive" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-destructive">{sitesDown}</p>
                    </CardContent>
                </Card>
                <Card className="border-border/50 hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Avg Response
                        </CardTitle>
                        <Clock className="h-4 w-4 text-[#1588D0]" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{avgResponseTime}ms</p>
                    </CardContent>
                </Card>
            </div>

            {/* Websites List */}
            {websites.length === 0 ? (
                <Card className="border-border/50 border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16">
                        <div className="w-16 h-16 rounded-2xl bg-[#1588D0]/10 flex items-center justify-center mb-4">
                            <Activity className="h-8 w-8 text-[#1588D0]" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">No websites yet</h3>
                        <p className="text-muted-foreground text-center max-w-sm mb-6">
                            Add your first website to start monitoring its uptime and
                            performance.
                        </p>
                        <Link href="/dashboard/websites/new">
                            <Button className="bg-[#1588D0] hover:bg-[#1276b5] text-white gap-2">
                                <Plus className="h-4 w-4" />
                                Add Your First Website
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    <h2 className="text-lg font-semibold">Your Websites</h2>
                    <div className="grid gap-3">
                        {websites.map((website) => {
                            const lastCheck = website.statusChecks[0];
                            const isUp = lastCheck?.status === "UP";
                            return (
                                <Link
                                    key={website.id}
                                    href={`/dashboard/websites/${website.id}`}
                                >
                                    <Card className="border-border/50 hover:border-[#1588D0]/30 hover:shadow-md transition-all duration-200 cursor-pointer group">
                                        <CardContent className="flex items-center gap-4 py-4">
                                            <div className="relative">
                                                <div
                                                    className={`w-3 h-3 rounded-full ${lastCheck
                                                        ? isUp
                                                            ? "bg-[#47E85D] pulse-green"
                                                            : "bg-destructive pulse-red"
                                                        : "bg-muted-foreground"
                                                        }`}
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium group-hover:text-[#1588D0] transition-colors">
                                                    {website.name}
                                                </p>
                                                <p className="text-sm text-muted-foreground truncate">
                                                    {website.url}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {lastCheck && (
                                                    <>
                                                        <Badge
                                                            variant={isUp ? "default" : "destructive"}
                                                            className={
                                                                isUp
                                                                    ? "bg-[#47E85D]/10 text-[#47E85D] hover:bg-[#47E85D]/20 border-[#47E85D]/20"
                                                                    : ""
                                                            }
                                                        >
                                                            {lastCheck.status}
                                                        </Badge>
                                                        {lastCheck.responseTime && (
                                                            <span className="text-sm text-muted-foreground hidden sm:inline">
                                                                {lastCheck.responseTime}ms
                                                            </span>
                                                        )}
                                                        <span className="text-xs text-muted-foreground hidden md:inline">
                                                            {new Date(
                                                                lastCheck.checkedAt
                                                            ).toLocaleTimeString()}
                                                        </span>
                                                    </>
                                                )}
                                                {!lastCheck && (
                                                    <Badge variant="secondary">Not checked</Badge>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
