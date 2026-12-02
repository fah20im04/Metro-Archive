import {
  GraduationCap,
  BookOpen,
  FileText,
  Users,
  Home,
  Library,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
import CurrentYear from "./CurrentYear";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-5 pt-14 pb-7 sm:px-8">
        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Description */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <GraduationCap size={24} />
              </div>
              <span className="text-xl font-bold tracking-tight text-foreground">
                MU<span className="text-primary">Archive</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-muted">
              Your university's collaborative knowledge hub. Discover academic
              resources, share learning materials, explore faculty profiles, and
              grow together as a community.
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm text-muted">
              <BookOpen size={16} className="text-primary" />
              <span>Learn. Share. Grow.</span>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-5 text-sm font-semibold text-foreground">
              Explore
            </h3>
            <ul className="space-y-3.5">
              {[
                { name: "Home", href: "/", icon: Home },
                { name: "Archives", href: "/archives", icon: Library },
                {
                  name: "Question Bank",
                  href: "/question-bank",
                  icon: FileText,
                },
                { name: "Faculty", href: "/faculty", icon: Users },
              ].map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="group flex w-fit items-center gap-2 text-sm text-muted transition-colors hover:text-primary"
                  >
                    <item.icon size={15} />
                    {item.name}
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h3 className="mb-5 text-sm font-semibold text-foreground">
              Platform
            </h3>
            <ul className="space-y-3.5 text-sm text-muted">
              <li>Academic Resources</li>
              <li>Semester Archives</li>
              <li>Past Exam Papers</li>
              <li>Faculty Insights</li>
              <li>Student Contributions</li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="mb-5 text-sm font-semibold text-foreground">
              About MUArchive
            </h3>
            <p className="text-sm leading-7 text-muted">
              Built to make academic resources more accessible and organized for
              the university community.
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted">
                <GraduationCap size={16} className="text-primary" />
                <span>Student-focused platform</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted">
                <Users size={16} className="text-primary" />
                <span>Community-driven learning</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 border-t border-border pt-6">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <p className="text-xs text-muted">
              © <CurrentYear /> MUArchive. All rights reserved.
            </p>

            <p className="text-xs text-muted">
              Made for the university community.
            </p>

            <Link
              href="/"
              className="text-xs font-medium text-muted transition-colors hover:text-primary"
            >
              Back to Home ↑
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
