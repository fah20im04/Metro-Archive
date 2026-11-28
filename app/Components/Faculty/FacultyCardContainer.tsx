"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpDown,
  Briefcase,
  Building2,
  GraduationCap,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  Heart,
} from "lucide-react";

import { DEPARTMENTS } from "@/app/data/department";
import SelectField from "@/app/Components/Form/SelectField";

interface FacultyMember {
  _id: string;
  name: string;
  designation: string;
  profileImage?: string | null;
  departmentIds?: number[];
  upvoteCount?: number;
}

interface FacultyCardContainerProps {
  faculty: FacultyMember[];
}

type SortOption = "default" | "most-liked" | "least-liked";

const ITEMS_PER_PAGE = 9;

const SORT_OPTIONS = [
  { value: "default", label: "Sort: Default" },
  { value: "most-liked", label: "Likes: Most to Least" },
  { value: "least-liked", label: "Likes: Least to Most" },
];

export default function FacultyCardContainer({
  faculty,
}: FacultyCardContainerProps) {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [designation, setDesignation] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [currentPage, setCurrentPage] = useState(1);

  // Get unique designations
  const designations = useMemo(
    () =>
      Array.from(
        new Set(faculty.map((member) => member.designation).filter(Boolean)),
      ).sort(),
    [faculty],
  );

  // Dropdown options, each with an "All" choice first
  const departmentOptions = [
    { value: "all", label: "All departments" },
    ...DEPARTMENTS.map((item) => ({
      value: String(item._id),
      label: item.name,
    })),
  ];

  const designationOptions = [
    { value: "all", label: "All designations" },
    ...designations.map((item) => ({ value: item, label: item })),
  ];

  // Filter and sort faculty members
  const filteredFaculty = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = faculty.filter((member) => {
      const matchesSearch =
        !query ||
        member.name.toLowerCase().includes(query) ||
        member.designation.toLowerCase().includes(query);

      const matchesDepartment =
        department === "all" ||
        member.departmentIds?.some((id) => String(id) === department);

      const matchesDesignation =
        designation === "all" || member.designation === designation;

      return matchesSearch && matchesDepartment && matchesDesignation;
    });

    if (sortBy === "most-liked") {
      return [...filtered].sort(
        (a, b) => (b.upvoteCount ?? 0) - (a.upvoteCount ?? 0),
      );
    }

    if (sortBy === "least-liked") {
      return [...filtered].sort(
        (a, b) => (a.upvoteCount ?? 0) - (b.upvoteCount ?? 0),
      );
    }

    return filtered;
  }, [faculty, search, department, designation, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredFaculty.length / ITEMS_PER_PAGE);

  const safePage = Math.min(currentPage, Math.max(totalPages, 1));

  const visibleFaculty = filteredFaculty.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE,
  );

  // Clear all filters
  function clearFilters() {
    setSearch("");
    setDepartment("all");
    setDesignation("all");
    setSortBy("default");
    setCurrentPage(1);
  }

  return (
    <div>
      {/* Filters */}
      <div className="mb-7 rounded-xl border border-border bg-card p-4">
        <div className="mb-4 flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          <h2 className="font-semibold">Find Faculty</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name or designation..."
              aria-label="Search faculty"
              className="w-full rounded-xl border border-default bg-surface py-3.5 pl-11 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/80 hover:border-strong focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
          </div>

          {/* Department filter */}
          <SelectField
            id="faculty-department-filter"
            ariaLabel="Filter by department"
            icon={Building2}
            value={department}
            placeholder="All departments"
            options={departmentOptions}
            onChange={(event) => {
              setDepartment(event.target.value);
              setCurrentPage(1);
            }}
          />

          {/* Designation filter */}
          <SelectField
            id="faculty-designation-filter"
            ariaLabel="Filter by designation"
            icon={Briefcase}
            value={designation}
            placeholder="All designations"
            options={designationOptions}
            onChange={(event) => {
              setDesignation(event.target.value);
              setCurrentPage(1);
            }}
          />

          {/* Sort by likes */}
          <SelectField
            id="faculty-sort"
            ariaLabel="Sort by like count"
            icon={ArrowUpDown}
            value={sortBy}
            placeholder="Sort: Default"
            options={SORT_OPTIONS}
            onChange={(event) => {
              setSortBy(event.target.value as SortOption);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {filteredFaculty.length} faculty members found
          </p>

          {(search ||
            department !== "all" ||
            designation !== "all" ||
            sortBy !== "default") && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:opacity-80"
            >
              <X className="h-4 w-4" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Faculty cards */}
      {filteredFaculty.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-16 text-center">
          <GraduationCap className="mx-auto h-12 w-12 text-muted-foreground" />

          <h2 className="mt-4 text-lg font-semibold">
            No faculty members found
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Try changing your search or filters.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleFaculty.map((member) => (
              <article
                key={member._id}
                className="group rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  {member.profileImage ? (
                    <Image
                      src={member.profileImage}
                      alt={member.name}
                      width={64}
                      height={64}
                      unoptimized
                      className="h-16 w-16 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <Link href={`/faculty/${member._id}`} className="min-w-0 flex-1">
                    <h2 className="line-clamp-2 font-semibold text-foreground">
                      {member.name}
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {member.designation}
                    </p>
                  </Link>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Heart className="h-4 w-4" />
                    {member.upvoteCount ?? 0} Like
                  </div>

                  <Link
                    href={`/faculty/${member._id}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:opacity-80"
                  >
                    View Profile
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <button
                disabled={safePage === 1}
                onClick={() => setCurrentPage(safePage - 1)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`h-10 min-w-10 rounded-lg border px-3 text-sm ${
                      safePage === page
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}

              <button
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage(safePage + 1)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
