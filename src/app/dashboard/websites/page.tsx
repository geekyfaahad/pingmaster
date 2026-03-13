"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
    Plus,
    RefreshCw,
    Globe,
    ExternalLink,
    Trash2,
    Loader2,
    Activity,
} from "lucide-react";
import { toast } from "sonner";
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

export default function WebsitesPage() {
    const [websites, setWebsites] = useState<Website[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [checkingId, setCheckingId] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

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

    const handleCheck = async (id: string) => {
        setCheckingId(id);
        try {
            const response = await fetch(`/api/websites/${id}/check`, {
                method: "POST",
            });
            if (response.ok) {
                await fetchWebsites();
                toast.success("Website checked!");
            }
        } catch {
            toast.error("Failed to check website");
        } finally {
            setCheckingId(null);
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            const response = await fetch(`/api/websites/${deleteId}`, {
                method: "DELETE",
            });
            if (response.ok) {
                setWebsites(websites.filter((w) => w.id !== deleteId));
                toast.success("Website deleted");
                setDeleteId(null);
            }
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

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Websites</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage your monitored websites
                    </p>
                </div>
                <Link href="/dashboard/websites/new">
                    <Button className="bg-[#1588D0] hover:bg-[#1276b5] text-white gap-2">
                        <Plus className="h-4 w-4" />
                        Add Website
                    </Button>
                </Link>
            </div>

            {websites.length === 0 ? (
                <Card className="border-border/50 border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16">
                        <div className="w-16 h-16 rounded-2xl bg-[#1588D0]/10 flex items-center justify-center mb-4">
                            <Activity className="h-8 w-8 text-[#1588D0]" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">No websites yet</h3>
                        <p className="text-muted-foreground text-center max-w-sm mb-6">
                            Start by adding a website to monitor.
                        </p>
                        <Link href="/dashboard/websites/new">
                            <Button className="bg-[#1588D0] hover:bg-[#1276b5] text-white gap-2">
                                <Plus className="h-4 w-4" />
                                Add Website
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {websites.map((website) => {
                        const lastCheck = website.statusChecks[0];
                        const isUp = lastCheck?.status === "UP";
                        return (
                            <Card
                                key={website.id}
                                className="border-border/50 hover:border-[#1588D0]/20 transition-all"
                            >
                                <CardContent className="p-5">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <div
                                                className={`w-3 h-3 rounded-full shrink-0 ${lastCheck
                                                        ? isUp
                                                            ? "bg-[#47E85D] pulse-green"
                                                            : "bg-destructive pulse-red"
                                                        : "bg-muted-foreground"
                                                    }`}
                                            />
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <Link
                                                        href={`/dashboard/websites/${website.id}`}
                                                        className="font-semibold hover:text-[#1588D0] transition-colors"
                                                    >
                                                        {website.name}
                                                    </Link>
                                                    <a
                                                        href={website.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-muted-foreground hover:text-[#1588D0] transition-colors"
                                                    >
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                    </a>
                                                </div>
                                                <p className="text-sm text-muted-foreground truncate">
                                                    {website.url}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 sm:gap-4">
                                            {lastCheck ? (
                                                <>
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
                                                    <span className="text-sm text-muted-foreground">
                                                        {lastCheck.responseTime}ms
                                                    </span>
                                                </>
                                            ) : (
                                                <Badge variant="secondary">Pending</Badge>
                                            )}

                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleCheck(website.id)}
                                                    disabled={checkingId === website.id}
                                                    className="h-8 w-8"
                                                >
                                                    <RefreshCw
                                                        className={`h-4 w-4 ${checkingId === website.id ? "animate-spin" : ""
                                                            }`}
                                                    />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => setDeleteId(website.id)}
                                                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Website</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this website? All status history
                            will be permanently removed. This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteId(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
