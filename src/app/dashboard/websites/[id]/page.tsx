"use client";

import { useEffect, useState, useCallback, use } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import {
    ArrowLeft,
    ExternalLink,
    RefreshCw,
    Trash2,
    Clock,
    Globe,
    Activity,
    ArrowUp,
    ArrowDown,
    Loader2,
    CheckCircle2,
    XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface StatusCheck {
    id: string;
    status: string;
    responseTime: number | null;
    statusCode: number | null;
    errorMessage: string | null;
    checkedAt: string;
}

interface Website {
    id: string;
    name: string;
    url: string;
    isActive: boolean;
    checkInterval: number;
    createdAt: string;
    statusChecks: StatusCheck[];
}

export default function WebsiteDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const router = useRouter();
    const [website, setWebsite] = useState<Website | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isChecking, setIsChecking] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchWebsite = useCallback(async () => {
        try {
            const response = await fetch(`/api/websites/${id}`);
            if (response.ok) {
                const data = await response.json();
                setWebsite(data);
            } else {
                toast.error("Website not found");
                router.push("/dashboard/websites");
            }
        } catch {
            toast.error("Failed to fetch website");
        } finally {
            setIsLoading(false);
        }
    }, [id, router]);

    useEffect(() => {
        fetchWebsite();
    }, [fetchWebsite]);

    const handleCheck = async () => {
        setIsChecking(true);
        try {
            await fetch(`/api/websites/${id}/check`, { method: "POST" });
            await fetchWebsite();
            toast.success("Check completed!");
        } catch {
            toast.error("Failed to check website");
        } finally {
            setIsChecking(false);
        }
    };

    const handleToggleActive = async () => {
        if (!website) return;
        try {
            await fetch(`/api/websites/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isActive: !website.isActive }),
            });
            setWebsite({ ...website, isActive: !website.isActive });
            toast.success(
                `Monitoring ${!website.isActive ? "enabled" : "paused"}`
            );
        } catch {
            toast.error("Failed to update website");
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await fetch(`/api/websites/${id}`, { method: "DELETE" });
            toast.success("Website deleted");
            router.push("/dashboard/websites");
        } catch {
            toast.error("Failed to delete website");
        } finally {
            setIsDeleting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[50vh]">
                <Loader2 className="h-8 w-8 animate-spin text-[#1588D0]" />
            </div>
        );
    }

    if (!website) return null;

    const lastCheck = website.statusChecks[0];
    const isUp = lastCheck?.status === "UP";
    const uptimeChecks = website.statusChecks.filter((c) => c.status === "UP").length;
    const uptimePercent =
        website.statusChecks.length > 0
            ? Math.round((uptimeChecks / website.statusChecks.length) * 100)
            : 0;
    const avgResponse =
        website.statusChecks.length > 0
            ? Math.round(
                website.statusChecks.reduce(
                    (sum, c) => sum + (c.responseTime || 0),
                    0
                ) / website.statusChecks.length
            )
            : 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/websites">
                        <Button variant="ghost" size="icon" className="h-9 w-9">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-bold tracking-tight">
                                {website.name}
                            </h1>
                            {lastCheck && (
                                <Badge
                                    variant={isUp ? "default" : "destructive"}
                                    className={
                                        isUp
                                            ? "bg-[#47E85D]/10 text-[#47E85D] border-[#47E85D]/20"
                                            : ""
                                    }
                                >
                                    {lastCheck.status}
                                </Badge>
                            )}
                        </div>
                        <a
                            href={website.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-muted-foreground hover:text-[#1588D0] transition-colors inline-flex items-center gap-1 mt-1"
                        >
                            {website.url}
                            <ExternalLink className="h-3 w-3" />
                        </a>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        onClick={handleCheck}
                        disabled={isChecking}
                        className="gap-2"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${isChecking ? "animate-spin" : ""}`}
                        />
                        Check Now
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => setShowDelete(true)}
                        className="gap-2 text-destructive hover:text-destructive"
                    >
                        <Trash2 className="h-4 w-4" />
                        Delete
                    </Button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-border/50">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Current Status
                        </CardTitle>
                        <Activity className="h-4 w-4 text-[#1588D0]" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2">
                            <div
                                className={`w-3 h-3 rounded-full ${lastCheck
                                        ? isUp
                                            ? "bg-[#47E85D] pulse-green"
                                            : "bg-destructive pulse-red"
                                        : "bg-muted-foreground"
                                    }`}
                            />
                            <p className="text-2xl font-bold">
                                {lastCheck ? lastCheck.status : "N/A"}
                            </p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-border/50">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Uptime
                        </CardTitle>
                        <ArrowUp className="h-4 w-4 text-[#47E85D]" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-[#47E85D]">
                            {uptimePercent}%
                        </p>
                    </CardContent>
                </Card>
                <Card className="border-border/50">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Avg Response
                        </CardTitle>
                        <Clock className="h-4 w-4 text-[#1588D0]" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{avgResponse}ms</p>
                    </CardContent>
                </Card>
                <Card className="border-border/50">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Checks
                        </CardTitle>
                        <Globe className="h-4 w-4 text-[#1588D0]" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{website.statusChecks.length}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Settings */}
            <Card className="border-border/50">
                <CardHeader>
                    <CardTitle className="text-lg">Settings</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label>Active Monitoring</Label>
                            <p className="text-sm text-muted-foreground">
                                {website.isActive
                                    ? "Website is being monitored"
                                    : "Monitoring is paused"}
                            </p>
                        </div>
                        <Switch
                            checked={website.isActive}
                            onCheckedChange={handleToggleActive}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Status History */}
            <Card className="border-border/50">
                <CardHeader>
                    <CardTitle className="text-lg">Status History</CardTitle>
                </CardHeader>
                <CardContent>
                    {website.statusChecks.length === 0 ? (
                        <div className="text-center py-8">
                            <Activity className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                            <p className="text-muted-foreground">
                                No checks yet. Click &quot;Check Now&quot; to run the first one.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                            {website.statusChecks.map((check) => (
                                <div
                                    key={check.id}
                                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                                >
                                    {check.status === "UP" ? (
                                        <CheckCircle2 className="h-4 w-4 text-[#47E85D] shrink-0" />
                                    ) : (
                                        <XCircle className="h-4 w-4 text-destructive shrink-0" />
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant={
                                                    check.status === "UP" ? "default" : "destructive"
                                                }
                                                className={
                                                    check.status === "UP"
                                                        ? "bg-[#47E85D]/10 text-[#47E85D] border-[#47E85D]/20 text-xs"
                                                        : "text-xs"
                                                }
                                            >
                                                {check.status}
                                            </Badge>
                                            {check.statusCode && (
                                                <span className="text-xs text-muted-foreground">
                                                    HTTP {check.statusCode}
                                                </span>
                                            )}
                                        </div>
                                        {check.errorMessage && (
                                            <p className="text-xs text-destructive mt-1 truncate">
                                                {check.errorMessage}
                                            </p>
                                        )}
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-sm font-medium">
                                            {check.responseTime ? `${check.responseTime}ms` : "—"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {new Date(check.checkedAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Delete Dialog */}
            <Dialog open={showDelete} onOpenChange={setShowDelete}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete {website.name}?</DialogTitle>
                        <DialogDescription>
                            This will permanently delete this website and all of its status
                            history. This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowDelete(false)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Delete Website
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
