"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Globe, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function NewWebsitePage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        url: "",
        checkInterval: "5",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await fetch("/api/websites", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name,
                    url: formData.url,
                    checkInterval: parseInt(formData.checkInterval),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                toast.error(data.error || "Failed to add website");
                return;
            }

            // Immediately run a check
            await fetch(`/api/websites/${data.id}/check`, { method: "POST" });

            toast.success("Website added & first check completed!");
            router.push("/dashboard/websites");
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/websites">
                    <Button variant="ghost" size="icon" className="h-9 w-9">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Add Website</h1>
                    <p className="text-muted-foreground mt-1">
                        Add a new website to monitor
                    </p>
                </div>
            </div>

            <Card className="border-border/50">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Globe className="h-5 w-5 text-[#1588D0]" />
                        Website Details
                    </CardTitle>
                    <CardDescription>
                        Enter the details of the website you want to monitor
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="name">Website Name</Label>
                            <Input
                                id="name"
                                placeholder="e.g., My Portfolio"
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                required
                                className="h-11"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="url">URL</Label>
                            <Input
                                id="url"
                                type="url"
                                placeholder="https://example.com"
                                value={formData.url}
                                onChange={(e) =>
                                    setFormData({ ...formData, url: e.target.value })
                                }
                                required
                                className="h-11"
                            />
                            <p className="text-xs text-muted-foreground">
                                Include the full URL with http:// or https://
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="interval">Check Interval</Label>
                            <Select
                                value={formData.checkInterval}
                                onValueChange={(value) =>
                                    setFormData({ ...formData, checkInterval: value })
                                }
                            >
                                <SelectTrigger className="h-11">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">Every 1 minute</SelectItem>
                                    <SelectItem value="5">Every 5 minutes</SelectItem>
                                    <SelectItem value="10">Every 10 minutes</SelectItem>
                                    <SelectItem value="15">Every 15 minutes</SelectItem>
                                    <SelectItem value="30">Every 30 minutes</SelectItem>
                                    <SelectItem value="60">Every 1 hour</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex gap-3 pt-2">
                            <Link href="/dashboard/websites" className="flex-1">
                                <Button variant="outline" className="w-full" type="button">
                                    Cancel
                                </Button>
                            </Link>
                            <Button
                                type="submit"
                                className="flex-1 bg-[#1588D0] hover:bg-[#1276b5] text-white"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <Globe className="mr-2 h-4 w-4" />
                                )}
                                {isLoading ? "Adding..." : "Add Website"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
