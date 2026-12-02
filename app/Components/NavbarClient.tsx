"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  UserCircle,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import { logoutAction } from "@/actions/auth";
import Image from "next/image";

export type CurrentUser = {
  id: string;
  name: string;
  universityId: string;
  email: string;
  role: string;
  departmentId: string | null;
  batch: string | null;
  accountStatus: string;
  createdAt: string;
};

type NavbarClientProps = {
  currentUser: CurrentUser | null;
};

function ThemeToggle({
  isDark,
  mounted,
  onToggle,
}: {
  isDark: boolean;
  mounted: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={!mounted}
      aria-label="Toggle theme"
      title="Toggle theme"
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-surface-secondary disabled:cursor-default"
    >
      {!mounted ? (
        <span className="h-[19px] w-[19px]" />
      ) : isDark ? (
        <Sun size={19} />
      ) : (
        <Moon size={19} />
      )}
    </button>
  );
}

export default function NavbarClient({ currentUser }: NavbarClientProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { resolvedTheme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const isLoggedIn = Boolean(currentUser);

  const dashboard = "/dashboard";

  const navLinks = [
    { label: "Home", href: "/" },
    ...(isLoggedIn
      ? [
          { label: "Archives", href: "/archives" },
          { label: "Question Bank", href: "/question-bank" },
        ]
      : []),
    { label: "Faculty", href: "/faculty" },
    { label: "About Us", href: "/about-us" },
  ];

  // Active route detection
  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  // Theme toggle
  const toggleTheme = () => {
    if (!mounted) return;

    setTheme(isDark ? "light" : "dark");
  };

  // Close navigation menus
  const closeMenus = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  // Logout
  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const result = await logoutAction();

      if (!result.success) {
        toast.error("Unable to log out. Please try again.");
        return;
      }

      closeMenus();

      router.replace("/");
      router.refresh();
    } catch {
      toast.error("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 text-foreground backdrop-blur-lg transition-colors">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-2.5"
        >
          <div className="relative h-10 w-16 overflow-hidden">
            <Image
              src="/mu_logo.png"
              alt="Metropolitan University logo"
              sizes="64px"
              fill
              className="rounded-xl object-cover"
            />
          </div>

          <span className="text-xl font-bold tracking-tight text-foreground">
            MU<span className="text-primary">Archive</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`text-sm transition-colors ${
                isActive(link.href)
                  ? "font-semibold text-primary"
                  : "font-medium text-muted hover:text-primary"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 sm:flex">
          <ThemeToggle
            isDark={isDark}
            mounted={mounted}
            onToggle={toggleTheme}
          />

          {currentUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition hover:bg-surface-secondary"
              >
                <UserCircle size={22} />
              </button>

              {profileOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close profile menu"
                    onClick={() => setProfileOpen(false)}
                    className="fixed inset-0 z-40 cursor-default"
                  />

                  <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-border bg-background p-4 shadow-lg">
                    <Link
                      href="/dashboard/settings"
                      onClick={() => setProfileOpen(false)}
                      className="block rounded-lg no-underline! transition hover:bg-surface-secondary"
                    >
                      <div className="flex items-center gap-3 p-1">
                        <UserCircle
                          size={32}
                          className="shrink-0 text-primary"
                        />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {currentUser.name}
                          </p>

                          <p className="truncate text-xs text-muted">
                            {currentUser.universityId}
                          </p>
                        </div>
                      </div>
                    </Link>

                    <div className="my-3 border-t border-border" />

                    <Link
                      href={dashboard}
                      onClick={() => setProfileOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface-secondary"
                    >
                      Dashboard
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-950/30"
                    >
                      <LogOut size={17} />
                      {loggingOut ? "Logging out..." : "Log out"}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-secondary"
              >
                Sign in
              </Link>

              <Link
                href="/auth/register"
                className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white! transition hover:bg-primary-hover"
              >
                Get Started
                <ArrowRight size={16} />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle
            isDark={isDark}
            mounted={mounted}
            onToggle={toggleTheme}
          />

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-lg p-2 text-foreground transition hover:bg-surface-secondary"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-border bg-background px-5 py-4 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenus}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium no-underline! transition ${
                  isActive(link.href)
                    ? "bg-primary-light text-primary"
                    : "text-foreground hover:bg-surface-secondary hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              {currentUser ? (
                <>
                  <Link
                    href="/dashboard/settings"
                    onClick={closeMenus}
                    className="block no-underline!"
                  >
                    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3">
                      <UserCircle size={28} className="shrink-0 text-primary" />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {currentUser.name}
                        </p>

                        <p className="text-xs text-muted">
                          {currentUser.universityId}
                        </p>
                      </div>
                    </div>
                  </Link>

                  <Link
                    href={dashboard}
                    onClick={closeMenus}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground no-underline! transition hover:bg-surface-secondary"
                  >
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-950/30"
                  >
                    <LogOut size={17} />
                    {loggingOut ? "Logging out..." : "Log out"}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    onClick={closeMenus}
                    className="rounded-lg px-3 py-2.5 text-sm font-semibold text-foreground no-underline! transition hover:bg-surface-secondary"
                  >
                    Sign in
                  </Link>

                  <Link
                    href="/auth/register"
                    onClick={closeMenus}
                    className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white! no-underline! transition hover:bg-blue-700"
                  >
                    Get Started
                    <ArrowRight size={16} />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
