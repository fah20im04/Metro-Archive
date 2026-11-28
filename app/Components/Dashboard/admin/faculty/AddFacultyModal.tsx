"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
    BadgeCheck,
    Briefcase,
    Building2,
    Loader2,
    Plus,
    X,
} from "lucide-react";

import {
    createFacultyAction,
    getFacultyFormOptionsAction,
} from "@/actions/faculty";
import SelectField from "@/app/Components/Form/SelectField";

interface FacultyForm {
    name: string;
    designation: string;
    profileImage: string;
    profileStatus: "active" | "inactive";
}

interface FormOptions {
    nextSourceId: number;
    designations: string[];
    departments: { id: number; name: string }[];
}

const emptyForm: FacultyForm = {
    name: "",
    designation: "",
    profileImage: "",
    profileStatus: "active",
};

const STATUS_OPTIONS = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
];

const inputClass =
    "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/10";

const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

export default function AddFacultyModal() {
    const router = useRouter();

    const [open, setOpen] = useState(false);
    const [form, setForm] = useState<FacultyForm>(emptyForm);
    const [departmentIds, setDepartmentIds] = useState<number[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [options, setOptions] = useState<FormOptions | null>(null);
    const [loadingOptions, setLoadingOptions] = useState(false);
    const [loadError, setLoadError] = useState("");

    const [isSaving, startSaving] = useTransition();

    // Open the modal and fetch the next faculty ID and dropdown options.
    async function openModal() {
        setOpen(true);
        setLoadingOptions(true);
        setLoadError("");

        const result = await getFacultyFormOptionsAction();

        if (result.success) {
            setOptions({
                nextSourceId: result.nextSourceId,
                designations: result.designations,
                departments: result.departments,
            });
        } else {
            setLoadError(result.message);
        }

        setLoadingOptions(false);
    }

    function closeModal() {
        if (isSaving) return;

        setOpen(false);
        setForm(emptyForm);
        setDepartmentIds([]);
        setErrors({});
        setOptions(null);
        setLoadError("");
    }

    // Close on Escape and lock page scroll while open
    useEffect(() => {
        if (!open) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") closeModal();
        }

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    });

    function updateField<K extends keyof FacultyForm>(
        key: K,
        value: FacultyForm[K],
    ) {
        setForm((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: "" }));
    }

    function addDepartment(value: string) {
        const id = Number(value);

        if (!id || departmentIds.includes(id)) return;

        setDepartmentIds((prev) => [...prev, id]);
        setErrors((prev) => ({ ...prev, departments: "" }));
    }

    function removeDepartment(id: number) {
        setDepartmentIds((prev) => prev.filter((item) => item !== id));
    }

    function validate() {
        const next: Record<string, string> = {};

        if (form.name.trim().length < 2) {
            next.name = "Name must be at least 2 characters.";
        }

        if (!form.designation) {
            next.designation = "Select a designation.";
        }

        if (departmentIds.length === 0) {
            next.departments = "Select at least one department.";
        }

        if (form.profileImage.trim()) {
            try {
                new URL(form.profileImage.trim());
            } catch {
                next.profileImage = "Enter a valid image URL.";
            }
        }

        setErrors(next);

        return Object.keys(next).length === 0;
    }

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!options || !validate()) return;

        startSaving(async () => {
            const result = await createFacultyAction({
                sourceId: options.nextSourceId,
                name: form.name.trim(),
                designation: form.designation,
                departmentIds,
                profileImage: form.profileImage.trim(),
                profileStatus: form.profileStatus,
            });

            if (!result.success) {
                // Map server field errors back onto the form fields.
                const fieldErrors = (result.errors ?? {}) as Record<
                    string,
                    string[] | undefined
                >;

                setErrors({
                    name: fieldErrors.name?.[0] ?? "",
                    designation: fieldErrors.designation?.[0] ?? "",
                    departments: fieldErrors.departmentIds?.[0] ?? "",
                    profileImage: fieldErrors.profileImage?.[0] ?? "",
                });

                toast.error(result.message);
                return;
            }

            toast.success(result.message);
            setOpen(false);
            setForm(emptyForm);
            setDepartmentIds([]);
            setErrors({});
            setOptions(null);
            router.refresh();
        });
    }

    const departmentName = (id: number) =>
        options?.departments.find((department) => department.id === id)
            ?.name ?? String(id);

    const departmentOptions =
        options?.departments
            .filter((department) => !departmentIds.includes(department.id))
            .map((department) => ({
                value: String(department.id),
                label: department.name,
            })) ?? [];

    const designationOptions =
        options?.designations.map((designation) => ({
            value: designation,
            label: designation,
        })) ?? [];

    return (
        <>
            <button
                type="button"
                onClick={openModal}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
                <Plus size={17} />
                Add faculty
            </button>

            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeModal();
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="add-faculty-title"
                        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xl"
                    >
                        {/* Header */}
                        <div className="flex items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
                            <div>
                                <h2
                                    id="add-faculty-title"
                                    className="text-lg font-bold text-foreground"
                                >
                                    Add faculty
                                </h2>

                                <p className="mt-1 text-sm text-muted">
                                    Create a new faculty profile.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={isSaving}
                                aria-label="Close"
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted transition hover:bg-background"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        {loadingOptions ? (
                            <div className="flex items-center justify-center gap-2 p-10 text-sm text-muted">
                                <Loader2 size={18} className="animate-spin" />
                                Loading form...
                            </div>
                        ) : loadError || !options ? (
                            <div className="p-6">
                                <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">
                                    {loadError || "Could not load the form."}
                                </p>
                            </div>
                        ) : (
                            <form
                                onSubmit={handleSubmit}
                                noValidate
                                className="flex min-h-0 flex-1 flex-col"
                            >
                                <div className="space-y-4 overflow-y-auto p-5 sm:p-6">
                                    {/* Faculty ID (generated) */}
                                    <div>
                                        <label
                                            htmlFor="faculty-source-id"
                                            className={labelClass}
                                        >
                                            Faculty ID
                                        </label>

                                        <input
                                            id="faculty-source-id"
                                            type="text"
                                            value={options.nextSourceId}
                                            readOnly
                                            className={`${inputClass} cursor-not-allowed font-mono text-muted`}
                                        />

                                        <p className="mt-1 text-xs text-muted">
                                            Generated automatically.
                                        </p>
                                    </div>

                                    {/* Name */}
                                    <div>
                                        <label
                                            htmlFor="faculty-name"
                                            className={labelClass}
                                        >
                                            Full name
                                        </label>

                                        <input
                                            id="faculty-name"
                                            type="text"
                                            value={form.name}
                                            onChange={(e) =>
                                                updateField("name", e.target.value)
                                            }
                                            placeholder="e.g. Dr. Jane Doe"
                                            maxLength={100}
                                            className={inputClass}
                                        />

                                        {errors.name && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    {/* Designation */}
                                    <div>
                                        <label
                                            htmlFor="faculty-designation"
                                            className={labelClass}
                                        >
                                            Designation
                                        </label>

                                        <SelectField
                                            id="faculty-designation"
                                            icon={Briefcase}
                                            value={form.designation}
                                            placeholder="Select designation"
                                            options={designationOptions}
                                            onChange={(e) =>
                                                updateField(
                                                    "designation",
                                                    e.target.value,
                                                )
                                            }
                                        />

                                        {errors.designation && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {errors.designation}
                                            </p>
                                        )}
                                    </div>

                                    {/* Departments (one or more) */}
                                    <div>
                                        <label
                                            htmlFor="faculty-department"
                                            className={labelClass}
                                        >
                                            Departments
                                        </label>

                                        {departmentOptions.length > 0 && (
                                            <SelectField
                                                id="faculty-department"
                                                icon={Building2}
                                                value=""
                                                placeholder={
                                                    departmentIds.length
                                                        ? "Add another department"
                                                        : "Select department"
                                                }
                                                options={departmentOptions}
                                                onChange={(e) =>
                                                    addDepartment(e.target.value)
                                                }
                                            />
                                        )}

                                        {departmentIds.length > 0 && (
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                {departmentIds.map((id) => (
                                                    <span
                                                        key={id}
                                                        className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
                                                    >
                                                        {departmentName(id)}

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeDepartment(id)
                                                            }
                                                            aria-label={`Remove ${departmentName(id)}`}
                                                            className="transition hover:text-red-500"
                                                        >
                                                            <X size={12} />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        {errors.departments && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {errors.departments}
                                            </p>
                                        )}
                                    </div>

                                    {/* Profile image */}
                                    <div>
                                        <label
                                            htmlFor="faculty-image"
                                            className={labelClass}
                                        >
                                            Profile image URL{" "}
                                            <span className="font-normal text-muted">
                                                (optional)
                                            </span>
                                        </label>

                                        <input
                                            id="faculty-image"
                                            type="url"
                                            value={form.profileImage}
                                            onChange={(e) =>
                                                updateField(
                                                    "profileImage",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="https://..."
                                            className={inputClass}
                                        />

                                        {errors.profileImage && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {errors.profileImage}
                                            </p>
                                        )}
                                    </div>

                                    {/* Status */}
                                    <div>
                                        <label
                                            htmlFor="faculty-status"
                                            className={labelClass}
                                        >
                                            Profile status
                                        </label>

                                        <SelectField
                                            id="faculty-status"
                                            icon={BadgeCheck}
                                            value={form.profileStatus}
                                            placeholder="Select status"
                                            options={STATUS_OPTIONS}
                                            onChange={(e) =>
                                                updateField(
                                                    "profileStatus",
                                                    e.target
                                                        .value as FacultyForm["profileStatus"],
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="flex items-center justify-end gap-3 border-t border-border p-5 sm:px-6">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        disabled={isSaving}
                                        className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted transition hover:bg-background"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
                                    >
                                        {isSaving && (
                                            <Loader2
                                                size={16}
                                                className="animate-spin"
                                            />
                                        )}
                                        {isSaving ? "Saving..." : "Add faculty"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
