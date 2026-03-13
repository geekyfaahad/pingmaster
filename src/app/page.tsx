"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Activity,
  ArrowRight,
  Shield,
  Zap,
  Globe,
  BarChart3,
  Bell,
  CheckCircle2,
} from "lucide-react";

export default function HomePage() {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Activity className="h-7 w-7 text-[#1588D0]" />
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#47E85D] pulse-green" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Ping<span className="text-[#1588D0]">Master</span>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              {session ? (
                <Link href="/dashboard">
                  <Button className="bg-[#1588D0] hover:bg-[#1276b5] text-white">
                    Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="ghost" className="hidden sm:flex">
                      Log in
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button className="bg-[#1588D0] hover:bg-[#1276b5] text-white">
                      Get Started
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background gradient orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-[#1588D0]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-[#47E85D]/10 rounded-full blur-3xl" />

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1588D0]/10 border border-[#1588D0]/20 text-[#1588D0] text-sm font-medium mb-8">
            <Zap className="h-4 w-4" />
            Real-time website monitoring
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Know When Your
            <br />
            <span className="gradient-text">Sites Go Down</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Monitor your websites 24/7 with instant status checks. Get a
            beautiful status page and never miss downtime again.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <Button
                size="lg"
                className="bg-[#1588D0] hover:bg-[#1276b5] text-white text-lg px-8 py-6 rounded-xl shadow-lg shadow-[#1588D0]/25 transition-all hover:shadow-xl hover:shadow-[#1588D0]/30 hover:-translate-y-0.5"
              >
                Start Monitoring Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/status">
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-8 py-6 rounded-xl border-2"
              >
                <Globe className="mr-2 h-5 w-5" />
                View Status Page
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto mt-16">
            <div>
              <p className="text-3xl font-bold text-[#47E85D]">99.9%</p>
              <p className="text-sm text-muted-foreground">Uptime Track</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-[#1588D0]">&lt;1s</p>
              <p className="text-sm text-muted-foreground">Check Speed</p>
            </div>
            <div>
              <p className="text-3xl font-bold gradient-text">24/7</p>
              <p className="text-sm text-muted-foreground">Monitoring</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything You Need to
              <span className="text-[#1588D0]"> Stay Online</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Powerful monitoring tools that keep you informed about your
              website&apos;s health and performance.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Globe,
                title: "Website Monitoring",
                description:
                  "Add any website URL and we'll check its status at your desired interval.",
                color: "#1588D0",
              },
              {
                icon: BarChart3,
                title: "Status Dashboard",
                description:
                  "Beautiful dashboard showing real-time status, response times, and uptime history.",
                color: "#47E85D",
              },
              {
                icon: Bell,
                title: "Instant Alerts",
                description:
                  "Get notified immediately when a website goes down so you can act fast.",
                color: "#1588D0",
              },
              {
                icon: Shield,
                title: "Secure & Private",
                description:
                  "Your data is protected with encrypted credentials and secure authentication.",
                color: "#47E85D",
              },
              {
                icon: Zap,
                title: "Lightning Fast",
                description:
                  "Sub-second health checks with intelligent HEAD/GET fallback for accuracy.",
                color: "#1588D0",
              },
              {
                icon: CheckCircle2,
                title: "Public Status Page",
                description:
                  "Share a clean, public status page with your users to build trust.",
                color: "#47E85D",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="group relative p-6 rounded-2xl bg-card border border-border/50 hover:border-[#1588D0]/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#1588D0]/5"
              >
                <div
                  className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4"
                  style={{ backgroundColor: `${feature.color}15` }}
                >
                  <feature.icon
                    className="h-6 w-6"
                    style={{ color: feature.color }}
                  />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="relative p-12 rounded-3xl bg-gradient-to-br from-[#1588D0]/10 via-background to-[#47E85D]/10 border border-border/50">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Ready to Monitor Your Websites?
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
              Start tracking your website uptime in seconds. No credit card
              required.
            </p>
            <Link href="/register">
              <Button
                size="lg"
                className="bg-[#1588D0] hover:bg-[#1276b5] text-white text-lg px-8 py-6 rounded-xl shadow-lg shadow-[#1588D0]/25"
              >
                Get Started Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#1588D0]" />
            <span className="font-semibold">
              Ping<span className="text-[#1588D0]">Master</span>
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} PingMaster. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
