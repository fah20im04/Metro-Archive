"use client";

import {
  Building2,
  CalendarDays,
  ClipboardList,
  FileText,
  Filter,
  LayoutGrid,
  Search,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

import SelectField from "@/app/Components/Form/SelectField";
import { DEPARTMENTS } from "@/app/data/auth";
import { RESOURCE_TYPES, EXAM_TYPES, type TabType } from "./types";

interface Props {
  activeTab: TabType;
  search: string;
  setSearch: (value: string) => void;

  resourceType: string;
  setResourceType: (value: string) => void;

  departmentCode: string;
  setDepartmentCode: (value: string) => void;

  departmentName: string;
  setDepartmentName: (value: string) => void;

  semester: string;
  setSemester: (value: string) => void;

  batch: string;
  setBatch: (value: string) => void;

  examType: string;
  setExamType: (value: string) => void;

  section: string;
  setSection: (value: string) => void;

  onClear: () => void;
}

// Same look as the register form's inputs and SelectField
const inputClass =
  "w-full rounded-xl border border-default bg-surface py-3.5 pl-11 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/80 hover:border-strong focus:border-primary focus:ring-4 focus:ring-primary/10";

const labelClass = "mb-1.5 block text-xs font-semibold text-muted-foreground";

// Dropdown options, with an "All" choice first (empty value = no filter)
const RESOURCE_TYPE_OPTIONS = [
  { value: "", label: "All resource types" },
  ...RESOURCE_TYPES.map((type) => ({ value: type, label: type })),
];

// Same department codes students pick when they register and upload
const DEPARTMENT_OPTIONS = [
  { value: "", label: "All departments" },
  ...DEPARTMENTS,
];

const EXAM_TYPE_OPTIONS = [
  { value: "", label: "All exam types" },
  ...EXAM_TYPES.map((type) => ({ value: type, label: type })),
];

// Text input with a leading icon and a label
function FilterInput({
  id,
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  icon: LucideIcon;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>

      <div className="relative">
        <Icon
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
        />

        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
      </div>
    </div>
  );
}

export default function ArchiveFilters({
  activeTab,
  search,
  setSearch,
  resourceType,
  setResourceType,
  departmentCode,
  setDepartmentCode,
  departmentName,
  setDepartmentName,
  semester,
  setSemester,
  batch,
  setBatch,
  examType,
  setExamType,
  section,
  setSection,
  onClear,
}: Props) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <Filter size={17} className="text-primary" />
        <h2 className="text-sm font-semibold text-foreground">
          Search and filters
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="relative sm:col-span-2 lg:col-span-3">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search archives"
            placeholder={
              activeTab === "resources"
                ? "Search by title, course, or department..."
                : "Search by title, course, batch, or exam type..."
            }
            className={inputClass}
          />
        </div>

        {activeTab === "resources" ? (
          <>
            <div>
              <label htmlFor="archive-resource-type" className={labelClass}>
                Resource type
              </label>
              <SelectField
                id="archive-resource-type"
                icon={FileText}
                value={resourceType}
                placeholder="All resource types"
                options={RESOURCE_TYPE_OPTIONS}
                onChange={(e) => setResourceType(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="archive-department-code" className={labelClass}>
                Department
              </label>
              <SelectField
                id="archive-department-code"
                icon={Building2}
                value={departmentCode}
                placeholder="All departments"
                options={DEPARTMENT_OPTIONS}
                onChange={(e) => setDepartmentCode(e.target.value)}
              />
            </div>
          </>
        ) : (
          <>
            <div>
              <label htmlFor="archive-department-name" className={labelClass}>
                Department
              </label>
              <SelectField
                id="archive-department-name"
                icon={Building2}
                value={departmentName}
                placeholder="All departments"
                options={DEPARTMENT_OPTIONS}
                onChange={(e) => setDepartmentName(e.target.value)}
              />
            </div>

            <FilterInput
              id="archive-semester"
              label="Semester"
              icon={CalendarDays}
              value={semester}
              onChange={setSemester}
              placeholder="e.g. 3.2"
            />

            <FilterInput
              id="archive-batch"
              label="Batch"
              icon={Users}
              value={batch}
              onChange={setBatch}
              placeholder="Batch"
            />

            <div>
              <label htmlFor="archive-exam-type" className={labelClass}>
                Exam type
              </label>
              <SelectField
                id="archive-exam-type"
                icon={ClipboardList}
                value={examType}
                placeholder="All exam types"
                options={EXAM_TYPE_OPTIONS}
                onChange={(e) => setExamType(e.target.value)}
              />
            </div>

            <FilterInput
              id="archive-section"
              label="Section"
              icon={LayoutGrid}
              value={section}
              onChange={setSection}
              placeholder="Section"
            />
          </>
        )}
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition hover:text-primary"
        >
          <X size={14} />
          Clear all filters
        </button>
      </div>
    </div>
  );
}
