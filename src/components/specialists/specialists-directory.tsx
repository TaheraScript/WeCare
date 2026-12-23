"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  RotateCcw,
  Search,
} from "lucide-react";

import { DoctorCard } from "@/components/specialists/doctor-card";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApiAction } from "@/hooks/use-api-action";
import type { Department, Specialty } from "@/lib/api/models";
import { departmentsService } from "@/lib/api/services/departments.service";
import { doctorsService } from "@/lib/api/services/doctors.service";
import { specialtiesService } from "@/lib/api/services/specialties.service";
import {
  MEDICAL_DEPARTMENTS,
  buildSpecialistSearchHref,
} from "@/lib/specialist-search";

const PAGE_SIZE = 9;

interface SortOption {
  value: string;
  label: string;
  sortBy?: string;
  order?: "asc" | "desc";
}

const SORT_OPTIONS: SortOption[] = [
  { value: "default", label: "Featured first" },
  {
    value: "consultationFee:asc",
    label: "Consultation fee: low to high",
    sortBy: "consultationFee",
    order: "asc",
  },
  {
    value: "consultationFee:desc",
    label: "Consultation fee: high to low",
    sortBy: "consultationFee",
    order: "desc",
  },
  {
    value: "experienceYears:desc",
    label: "Most experienced",
    sortBy: "experienceYears",
    order: "desc",
  },
  {
    value: "createdAt:desc",
    label: "Newest profiles",
    sortBy: "createdAt",
    order: "desc",
  },
  {
    value: "specialization:asc",
    label: "Specialty A to Z",
    sortBy: "specialization",
    order: "asc",
  },
];

type VerificationFilter = "all" | "verified" | "unverified";

interface DirectoryInitialState {
  search: string;
  specialty: string;
  condition: string;
  department: string;
  location: string;
  minFee: string;
  maxFee: string;
  verification: VerificationFilter;
  sort: string;
  page: number;
}

function sortToValue(sortBy: string, order: string): string {
  if (!sortBy) {
    return "default";
  }

  const match = SORT_OPTIONS.find(
    (option) =>
      option.sortBy === sortBy &&
      option.order === (order === "desc" ? "desc" : "asc")
  );

  return match?.value ?? "default";
}

function getVisiblePages(current: number, total: number): number[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const start = Math.max(1, Math.min(current - 2, total - 4));
  return Array.from({ length: 5 }, (_, index) => start + index);
}

function parseFeeInput(raw: string): {
  value?: number;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {};
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { error: "Enter a consultation fee of 0 or more." };
  }

  return { value: parsed };
}

export function SpecialistsDirectorySkeleton() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14"
    >
      <div className="h-9 w-64 animate-pulse rounded-control bg-muted" />
      <div className="mt-3 h-5 w-96 max-w-full animate-pulse rounded-control bg-muted" />
      <div className="mt-6 h-64 w-full animate-pulse rounded-panel bg-muted" />
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-96 animate-pulse rounded-panel bg-muted"
          />
        ))}
      </div>
      <span className="sr-only">Loading specialists...</span>
    </section>
  );
}

export function SpecialistsDirectory() {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const {
    execute: loadDepartments,
    data: departmentsData,
  } = useApiAction(departmentsService.list);
  const {
    execute: loadSpecialties,
    data: specialtiesData,
  } = useApiAction(specialtiesService.list);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  useEffect(() => {
    void loadSpecialties();
  }, [loadSpecialties]);

  const verifiedParam = searchParams.get("verified");
  const verification: VerificationFilter =
    verifiedParam === "true"
      ? "verified"
      : verifiedParam === "false"
        ? "unverified"
        : "all";
  const pageRaw = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1;

  const initialState: DirectoryInitialState = {
    search: searchParams.get("search") ?? "",
    specialty: searchParams.get("specialty") ?? "",
    condition: searchParams.get("condition") ?? "",
    department: searchParams.get("department") ?? "",
    location: searchParams.get("location") ?? "",
    minFee: searchParams.get("minFee") ?? "",
    maxFee: searchParams.get("maxFee") ?? "",
    verification,
    sort: sortToValue(
      searchParams.get("sortBy") ?? "",
      searchParams.get("order") ?? ""
    ),
    page,
  };

  return (
    <SpecialistsDirectoryContent
      key={queryString}
      initial={initialState}
      departments={departmentsData ?? []}
      specialties={specialtiesData ?? []}
    />
  );
}

function SpecialistsDirectoryContent({
  initial,
  departments,
  specialties,
}: {
  initial: DirectoryInitialState;
  departments: Department[];
  specialties: Specialty[];
}) {
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState(initial.search);
  const [specialty, setSpecialty] = useState(initial.specialty);
  const [condition, setCondition] = useState(initial.condition);
  const [department, setDepartment] = useState(
    initial.department || "all"
  );
  const [location, setLocation] = useState(initial.location);
  const [minFee, setMinFee] = useState(initial.minFee);
  const [maxFee, setMaxFee] = useState(initial.maxFee);
  const [verification, setVerification] = useState<VerificationFilter>(
    initial.verification
  );
  const [sort, setSort] = useState(initial.sort);
  const [feeError, setFeeError] = useState<string | null>(null);

  const {
    execute: loadDoctors,
    status,
    data: pageResult,
    error,
  } = useApiAction(doctorsService.listPaginated);

  const activeSearch = initial.search.trim();
  const activeSpecialty =
    initial.specialty.trim().toLowerCase() === "all"
      ? ""
      : initial.specialty.trim();
  const activeCondition = initial.condition.trim();
  const activeDepartment =
    initial.department.trim() === "all"
      ? ""
      : initial.department.trim();
  const activeLocation = initial.location.trim();
  const activeMinFee = initial.minFee.trim();
  const activeMaxFee = initial.maxFee.trim();
  const activeVerification = initial.verification;
  const activeSort = SORT_OPTIONS.find(
    (option) => option.value === initial.sort
  );
  const activePage = initial.page;
  const isLoading = status === "idle" || status === "loading";

  const minFeeNumber = parseFeeInput(activeMinFee).value;
  const maxFeeNumber = parseFeeInput(activeMaxFee).value;

  const hasFilters = Boolean(
    activeSearch ||
      activeSpecialty ||
      activeCondition ||
      activeDepartment ||
      activeLocation ||
      activeMinFee ||
      activeMaxFee ||
      activeVerification !== "all"
  );
  const hasCustomization =
    hasFilters || initial.sort !== "default";

  useEffect(() => {
    void loadDoctors({
      search: activeSearch || undefined,
      specialty: activeSpecialty || undefined,
      condition: activeCondition || undefined,
      department: activeDepartment || undefined,
      location: activeLocation || undefined,
      minFee: minFeeNumber,
      maxFee: maxFeeNumber,
      verified:
        activeVerification === "verified"
          ? true
          : activeVerification === "unverified"
            ? false
            : undefined,
      sortBy: activeSort?.sortBy,
      order: activeSort?.order,
      page: activePage,
      limit: PAGE_SIZE,
    });
  }, [
    loadDoctors,
    activeSearch,
    activeSpecialty,
    activeCondition,
    activeDepartment,
    activeLocation,
    minFeeNumber,
    maxFeeNumber,
    activeVerification,
    activeSort,
    activePage,
  ]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeeError(null);

    const min = parseFeeInput(minFee);
    const max = parseFeeInput(maxFee);
    if (min.error || max.error) {
      setFeeError(min.error ?? max.error ?? null);
      return;
    }

    if (
      min.value !== undefined &&
      max.value !== undefined &&
      min.value > max.value
    ) {
      setFeeError("Minimum fee cannot be greater than maximum fee.");
      return;
    }

    const selectedSort = SORT_OPTIONS.find(
      (option) => option.value === sort
    );

    router.push(
      buildSpecialistSearchHref({
        search: searchTerm,
        specialty: specialty === "all" ? undefined : specialty,
        condition,
        department: department === "all" ? undefined : department,
        location,
        minFee: min.value,
        maxFee: max.value,
        verified:
          verification === "all" ? undefined : verification,
        sortBy: selectedSort?.sortBy,
        order: selectedSort?.order,
      })
    );
  }

  function clearFilters() {
    setFeeError(null);
    router.push(buildSpecialistSearchHref());
  }

  function goToPage(pageNumber: number) {
    router.push(
      buildSpecialistSearchHref({
        search: activeSearch,
        specialty: activeSpecialty,
        condition: activeCondition,
        department: activeDepartment,
        location: activeLocation,
        minFee: activeMinFee,
        maxFee: activeMaxFee,
        verified:
          activeVerification === "all" ? undefined : activeVerification,
        sortBy: activeSort?.sortBy,
        order: activeSort?.order,
        page: pageNumber,
      })
    );
  }

  function retryDoctors() {
    void loadDoctors({
      search: activeSearch || undefined,
      specialty: activeSpecialty || undefined,
      condition: activeCondition || undefined,
      department: activeDepartment || undefined,
      location: activeLocation || undefined,
      minFee: minFeeNumber,
      maxFee: maxFeeNumber,
      verified:
        activeVerification === "verified"
          ? true
          : activeVerification === "unverified"
            ? false
            : undefined,
      sortBy: activeSort?.sortBy,
      order: activeSort?.order,
      page: activePage,
      limit: PAGE_SIZE,
    });
  }

  const departmentNames = departments
    .map((item) => item.name?.trim() || item.id)
    .filter((name) => name.length > 0);
  const specialtyNames = specialties
    .map((item) => item.name?.trim())
    .filter((name): name is string => Boolean(name));
  const fallbackSpecialties = MEDICAL_DEPARTMENTS.map((item) => item.name);
  const specialtySuggestions = [
    ...new Set([...specialtyNames, ...fallbackSpecialties]),
  ];
  const pagination = pageResult?.pagination;
  const visiblePages = pagination
    ? getVisiblePages(pagination.page, pagination.totalPages)
    : [];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="border-b border-border pb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Find specialists
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-pretty text-muted-foreground">
          Search registered specialists by specialty or medical condition, then
          filter by department, location, fee range, and verification status.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 rounded-panel border border-border bg-card p-4 sm:p-5"
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="directory-search">
              Search specialty or medical condition
            </Label>
            <Input
              id="directory-search"
              name="search"
              placeholder="e.g. Cardiology, diabetes, or care focus"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="directory-specialty">Specialty</Label>
            <Input
              id="directory-specialty"
              name="specialty"
              list="directory-specialty-options"
              placeholder="e.g. Cardiology"
              value={specialty}
              onChange={(event) => setSpecialty(event.target.value)}
            />
            <datalist id="directory-specialty-options">
              {specialtySuggestions.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="directory-condition">Medical condition</Label>
            <Input
              id="directory-condition"
              name="condition"
              placeholder="e.g. diabetes"
              value={condition}
              onChange={(event) => setCondition(event.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="directory-department">Department</Label>
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger id="directory-department" className="w-full">
                <SelectValue placeholder="All departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All departments</SelectItem>
                {departmentNames.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
                {initial.department &&
                initial.department !== "all" &&
                !departmentNames.includes(initial.department) ? (
                  <SelectItem value={initial.department}>
                    {initial.department}
                  </SelectItem>
                ) : null}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="directory-location">Location / city</Label>
            <Input
              id="directory-location"
              name="location"
              placeholder="e.g. Toronto"
              autoComplete="address-level2"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="directory-min-fee">Minimum fee</Label>
            <Input
              id="directory-min-fee"
              name="minFee"
              type="number"
              inputMode="decimal"
              min={0}
              step="1"
              placeholder="Any"
              value={minFee}
              onChange={(event) => setMinFee(event.target.value)}
              aria-invalid={Boolean(feeError)}
              aria-describedby={
                feeError ? "directory-fee-error" : undefined
              }
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="directory-max-fee">Maximum fee</Label>
            <Input
              id="directory-max-fee"
              name="maxFee"
              type="number"
              inputMode="decimal"
              min={0}
              step="1"
              placeholder="Any"
              value={maxFee}
              onChange={(event) => setMaxFee(event.target.value)}
              aria-invalid={Boolean(feeError)}
              aria-describedby={
                feeError ? "directory-fee-error" : undefined
              }
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="directory-verification">Verification</Label>
            <Select
              value={verification}
              onValueChange={(value) => {
                if (
                  value === "all" ||
                  value === "verified" ||
                  value === "unverified"
                ) {
                  setVerification(value);
                }
              }}
            >
              <SelectTrigger
                id="directory-verification"
                className="w-full"
              >
                <SelectValue placeholder="All verification statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  All verification statuses
                </SelectItem>
                <SelectItem value="verified">Verified only</SelectItem>
                <SelectItem value="unverified">Not verified</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="directory-sort">Sort by</Label>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger id="directory-sort" className="w-full">
                <SelectValue placeholder="Featured first" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-end gap-2 md:col-span-2">
            <Button type="submit" className="w-full sm:w-auto">
              <Search className="size-4" aria-hidden="true" />
              Apply filters
            </Button>
            {hasCustomization ? (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Clear filters
              </Button>
            ) : null}
          </div>
        </div>

        {feeError ? (
          <p
            id="directory-fee-error"
            role="alert"
            className="mt-3 text-sm text-destructive"
          >
            {feeError}
          </p>
        ) : null}
      </form>

      <div className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <h2 className="text-lg font-semibold tracking-tight">
            Registered specialists
          </h2>
          {status === "success" && pageResult ? (
            <span className="font-mono text-xs text-muted-foreground">
              {pageResult.total}{" "}
              {pageResult.total === 1 ? "specialist" : "specialists"} · Page{" "}
              {pageResult.page} of {Math.max(1, pageResult.totalPages)}
            </span>
          ) : null}
        </div>

        <div className="mt-5">
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[30rem] animate-pulse rounded-panel bg-muted"
                />
              ))}
              <span className="sr-only">Loading specialists...</span>
            </div>
          ) : error ? (
            <div className="max-w-xl">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Unable to load specialists</AlertTitle>
                <AlertDescription>
                  {error.message || "Please try again in a moment."}
                </AlertDescription>
              </Alert>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={retryDoctors}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : pageResult && pageResult.doctors.length > 0 ? (
            <>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {pageResult.doctors.map((doctor) => (
                  <DoctorCard key={doctor.id} doctor={doctor} />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 ? (
                <nav
                  aria-label="Specialist results pagination"
                  className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5"
                >
                  <p className="text-xs text-muted-foreground">
                    Showing{" "}
                    {(pagination.page - 1) * pagination.limit + 1} to{" "}
                    {Math.min(
                      pagination.total,
                      pagination.page * pagination.limit
                    )}{" "}
                    of {pagination.total} specialists
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label="Previous page"
                      disabled={!pagination.hasPreviousPage}
                      onClick={() => goToPage(pagination.page - 1)}
                    >
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </Button>

                    {visiblePages.map((pageNumber) => (
                      <Button
                        key={pageNumber}
                        type="button"
                        variant={
                          pageNumber === pagination.page
                            ? "default"
                            : "outline"
                        }
                        size="icon-sm"
                        aria-label={`Page ${pageNumber}`}
                        aria-current={
                          pageNumber === pagination.page
                            ? "page"
                            : undefined
                        }
                        onClick={() => goToPage(pageNumber)}
                      >
                        {pageNumber}
                      </Button>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label="Next page"
                      disabled={!pagination.hasNextPage}
                      onClick={() => goToPage(pagination.page + 1)}
                    >
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </nav>
              ) : null}
            </>
          ) : (
            <div className="rounded-panel border border-dashed border-border bg-card px-5 py-12 text-center">
              <p className="font-medium">No specialists matched.</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                Try a different specialty, condition, department, location, or
                fee range. Clear the filters to see the full directory.
              </p>
              {hasCustomization ? (
                <Button
                  type="button"
                  variant="outline"
                  className="mt-5"
                  onClick={clearFilters}
                >
                  Clear filters
                </Button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
