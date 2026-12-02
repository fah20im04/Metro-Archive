import Link from "next/link";
import {
  Archive,
  ArrowRight,
  BookOpen,
  Bookmark,
  FileText,
  GraduationCap,
  Sparkles,
  Upload,
  Users,
  Library,
  BookMarked,
  TrendingUp,
} from "lucide-react";

import { getMyQuestionPapersAction } from "@/actions/questionPaper";
import { getMyBookmarksAction } from "@/actions/bookmark";

interface StudentDashboardProps {
  name: string;
}

export default async function StudentDashboard({
  name,
}: StudentDashboardProps) {
  let questionPaperCount = 0;
  let bookmarkCount = 0;
  let dataLoadError = false;

  try {
    const [papersResult, bookmarksResult] = await Promise.all([
      getMyQuestionPapersAction(),
      getMyBookmarksAction(),
    ]);

    if (papersResult?.success) {
      questionPaperCount = papersResult.papers?.length ?? 0;
    } else {
      dataLoadError = true;
    }

    if (bookmarksResult?.success) {
      bookmarkCount = bookmarksResult.bookmarks?.length ?? 0;
    } else {
      dataLoadError = true;
    }
  } catch {
    dataLoadError = true;
  }

  const firstName = name?.trim().split(" ")[0] || "Student";

  const stats = [
    {
      label: "Question Papers",
      value: dataLoadError ? "—" : questionPaperCount,
      description: "Papers you've contributed",
      icon: FileText,
      href: "/dashboard/student/question-bank",
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/15",
    },
    {
      label: "Saved Resources",
      value: dataLoadError ? "—" : bookmarkCount,
      description: "Materials saved for later",
      icon: Bookmark,
      href: "/dashboard/student/bookmarks",
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/15",
    },
    {
      label: "Academic Library",
      value: "Explore",
      description: "Notes, reports and resources",
      icon: Library,
      href: "/dashboard/student/archives",
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/15",
    },
  ];

  const quickLinks = [
    {
      title: "Browse Archives",
      description: "Explore notes, lab reports and study materials.",
      icon: Archive,
      href: "/dashboard/student/archives",
      tag: "STUDY MATERIALS",
    },
    {
      title: "Question Bank",
      description: "Prepare with previous semester questions.",
      icon: BookOpen,
      href: "/dashboard/student/question-bank",
      tag: "EXAM PREPARATION",
    },
    {
      title: "Faculty Directory",
      description: "Discover faculty profiles and student reviews.",
      icon: GraduationCap,
      href: "/faculty",
      tag: "UNIVERSITY",
    },
    {
      title: "My Bookmarks",
      description: "Quickly access your saved resources.",
      icon: Bookmark,
      href: "/dashboard/student/bookmarks",
      tag: "SAVED ITEMS",
    },
  ];

  return (
    <div className="space-y-8 pb-8">
      {/* Welcome Section */}
      <section className="relative isolate overflow-hidden rounded-2xl bg-primary p-6 text-white shadow-sm sm:p-8 lg:p-9">
        <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-1/3 -z-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

        <div className="relative max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-white/90">
            <Sparkles size={14} />
            MUArchive STUDENT PORTAL
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            Welcome back, {firstName}!
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-7 text-white/80 sm:text-base">
            Your academic journey starts here. Explore learning materials,
            prepare for exams and share knowledge with your university
            community.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/dashboard/student/archives"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#722D3A]! no-underline! shadow-sm transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Explore Archives
              <ArrowRight size={16} />
            </Link>

            <Link
              href="/dashboard/student/question-bank"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white! no-underline! transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <BookOpen size={16} />
              Question Bank
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-6 right-8 hidden opacity-10 lg:block">
          <GraduationCap size={150} strokeWidth={1} />
        </div>
      </section>

      {/* Overview */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold tracking-tight">
                Your Overview
              </h2>
              <TrendingUp size={17} className="text-primary" />
            </div>
            <p className="mt-1 text-sm text-muted">
              Your personal academic activity at a glance.
            </p>
            {dataLoadError && (
              <p role="alert" className="mt-2 text-sm text-danger">
                Some dashboard activity could not be loaded. Please try again
                later.
              </p>
            )}
          </div>

          <span className="rounded-lg border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-muted">
            Student Dashboard
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="card group rounded-2xl border border-border p-5 no-underline! transition-all duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border ${stat.border} ${stat.bg} ${stat.color}`}
                  >
                    <Icon size={22} />
                  </div>

                  <div className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition group-hover:bg-primary/10 group-hover:text-primary">
                    <ArrowRight size={17} />
                  </div>
                </div>

                <div className="mt-6">
                  <p className="text-3xl font-bold tracking-tight tabular-nums">
                    {stat.value}
                  </p>
                  <h3 className="mt-1 text-sm font-semibold">{stat.label}</h3>
                  <p className="mt-1 text-xs text-muted">{stat.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick Access */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold tracking-tight">Quick Access</h2>
          <p className="mt-1 text-sm text-muted">
            Everything you need for your academic life.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="card group flex items-center gap-4 rounded-2xl border border-border p-4 no-underline! transition-all duration-200 hover:border-primary/30 hover:shadow-md sm:p-5"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon size={22} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="mb-1 text-[10px] font-semibold tracking-widest text-primary">
                    {item.tag}
                  </p>

                  <h3 className="text-sm font-semibold">{item.title}</h3>

                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {item.description}
                  </p>
                </div>

                <ArrowRight
                  size={17}
                  className="shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-primary"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Contribution Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              <Upload size={22} />
            </div>

            <div>
              <span className="text-xs font-semibold tracking-wider text-primary">
                CONTRIBUTE TO YOUR COMMUNITY
              </span>

              <h2 className="mt-1 text-base font-bold">Share your knowledge</h2>

              <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted">
                Have useful notes, lab reports or previous question papers?
                Share them and help fellow students learn together.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/student/contributions"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white! no-underline! shadow-sm transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            My Contributions
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Faculty Discovery */}
      <section className="card flex flex-col gap-4 rounded-2xl border border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-secondary text-primary">
            <Users size={22} />
          </div>

          <div>
            <h2 className="text-sm font-bold">Get to know your faculty</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Explore faculty profiles, ratings and student experiences.
            </p>
          </div>
        </div>

        <Link
          href="/faculty"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-surface-secondary px-4 py-2.5 text-sm font-semibold text-foreground! no-underline! transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary!"
        >
          Browse Faculty
          <ArrowRight size={16} />
        </Link>
      </section>

      {/* Helpful Note */}
      <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-secondary/50 p-4">
        <div className="mt-0.5 text-primary">
          <BookMarked size={18} />
        </div>
        <div>
          <p className="text-xs font-semibold">Make the most of MUArchive</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Bookmark useful resources, explore previous semester questions and
            contribute materials to build a better academic archive.
          </p>
        </div>
      </div>
    </div>
  );
}
