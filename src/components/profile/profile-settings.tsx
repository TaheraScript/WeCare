"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  CheckCircle2,
  CircleAlert,
  ImagePlus,
  Loader2,
  RotateCcw,
  Save,
  ShieldCheck,
  Upload,
} from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import { useAuth } from "@/components/auth/auth-provider";
import { RoleBadge } from "@/components/layout/user-identity";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Textarea } from "@/components/ui/textarea";
import { useApiAction } from "@/hooks/use-api-action";
import type { Profile } from "@/lib/api/models";
import { profileService } from "@/lib/api/services/profile.service";
import {
  PROFILE_IMAGE_TYPES,
  profileToFormValues,
  toProfileUpdateInput,
  validateProfileForm,
  validateProfileImage,
  type ProfileFormField,
  type ProfileFormErrors,
  type ProfileFormValues,
  type ProfileGenderOption,
} from "@/lib/profile-validation";

function getProfileInitials(name: string | null, email: string | null): string {
  const source = name?.trim() || email?.trim() || "";
  if (!source) {
    return "WC";
  }

  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

export function ProfileSettings() {
  const {
    execute: loadProfile,
    status: loadStatus,
    data: loadedProfile,
    error: loadError,
  } = useApiAction(profileService.getMine);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const isLoading = loadStatus === "idle" || loadStatus === "loading";

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="border-b border-border pb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Profile settings
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-pretty text-muted-foreground">
          Manage the personal details people see across WeCare and keep your
          profile photo current.
        </p>
      </div>

      {isLoading ? (
        <ProfileSkeleton />
      ) : loadError ? (
        <div className="mt-8 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load your profile</AlertTitle>
            <AlertDescription>
              {loadError.message || "Please try again in a moment."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadProfile();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : loadedProfile ? (
        <ProfileEditor
          key={loadedProfile.id}
          initialProfile={loadedProfile}
        />
      ) : null}
    </section>
  );
}

function ProfileSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12"
    >
      <div className="rounded-panel border border-border bg-card p-5 sm:p-6">
        <div className="h-5 w-44 animate-pulse rounded-control bg-muted" />
        <div className="mt-2 h-4 w-72 max-w-full animate-pulse rounded-control bg-muted" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="grid gap-2">
              <div className="h-4 w-24 animate-pulse rounded-control bg-muted" />
              <div className="h-11 w-full animate-pulse rounded-control bg-muted" />
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-5">
        <div className="rounded-panel border border-border bg-card p-5">
          <div className="h-5 w-32 animate-pulse rounded-control bg-muted" />
          <div className="mt-4 flex items-center gap-4">
            <div className="size-20 animate-pulse rounded-panel bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 animate-pulse rounded-control bg-muted" />
              <div className="h-3 w-40 animate-pulse rounded-control bg-muted" />
            </div>
          </div>
          <div className="mt-5 h-11 w-36 animate-pulse rounded-control bg-muted" />
        </div>
        <div className="h-44 animate-pulse rounded-panel bg-muted" />
      </div>
      <span className="sr-only">Loading your profile...</span>
    </div>
  );
}

function ProfileEditor({ initialProfile }: { initialProfile: Profile }) {
  const { refetch } = useAuth();
  const [profile, setProfile] = useState(initialProfile);
  const [form, setForm] = useState<ProfileFormValues>(() =>
    profileToFormValues(initialProfile)
  );
  const [fieldErrors, setFieldErrors] = useState<ProfileFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [imageSuccess, setImageSuccess] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isBusy = isSaving || isUploading;
  const avatarSrc = previewUrl ?? profile.profileImageUrl ?? undefined;
  const displayName =
    profile.name?.trim() || profile.email?.trim() || "WeCare user";

  useEffect(() => {
    if (!previewUrl) {
      return;
    }

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function clearFieldError(field: ProfileFormField) {
    setFieldErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }

      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function updateField<K extends ProfileFormField>(
    field: K,
    value: ProfileFormValues[K]
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setSuccessMessage(null);
    clearFieldError(field);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const errors = validateProfileForm(form);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setFormError("Please fix the highlighted fields and try again.");
      return;
    }

    if (isBusy) {
      return;
    }

    setIsSaving(true);

    try {
      const result = await profileService.updateMine(
        toProfileUpdateInput(form)
      );

      if (!result.success) {
        setFormError(
          result.error.message || "Unable to save profile changes."
        );
        return;
      }

      setProfile(result.data);
      setForm(profileToFormValues(result.data));
      setSuccessMessage("Profile updated successfully.");
      await refetch().catch(() => undefined);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save profile changes."
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    setImageSuccess(null);

    if (!file) {
      return;
    }

    const fileError = validateProfileImage(file);
    if (fileError) {
      setImageError(fileError);
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    setImageError(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function clearSelectedFile() {
    setSelectedFile(null);
    setPreviewUrl(null);
    setImageError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleUpload() {
    if (!selectedFile) {
      setImageError("Choose an image before uploading.");
      return;
    }

    if (isBusy) {
      return;
    }

    setIsUploading(true);
    setImageError(null);
    setImageSuccess(null);

    try {
      const result = await profileService.uploadMineImage(selectedFile);

      if (!result.success) {
        setImageError(
          result.error.message || "Unable to upload profile image."
        );
        return;
      }

      setProfile(result.data.profile);
      setSelectedFile(null);
      setPreviewUrl(null);
      setImageSuccess(
        result.data.message ?? "Profile image updated successfully."
      );
      await refetch().catch(() => undefined);
    } catch (error) {
      setImageError(
        error instanceof Error
          ? error.message
          : "Unable to upload profile image."
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isBusy}
        className="rounded-panel border border-border bg-card p-5 sm:p-6"
      >
        <div className="border-b border-border pb-4">
          <h2 className="text-lg font-semibold tracking-tight">
            Personal information
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            Update your name, contact details, and personal notes. Email and
            role are managed by your account.
          </p>
        </div>

        {formError ? (
          <div className="mt-5">
            <FormAlert title="Unable to save profile" message={formError} />
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="mt-5 flex items-start gap-2 rounded-panel border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"
          >
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p>{successMessage}</p>
          </div>
        ) : null}

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="profile-name">Name</Label>
            <Input
              id="profile-name"
              name="name"
              autoComplete="name"
              placeholder="Alex Morgan"
              value={form.name}
              onChange={(event) => {
                updateField("name", event.target.value);
              }}
              disabled={isBusy}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={
                fieldErrors.name ? "profile-name-error" : undefined
              }
            />
            {fieldErrors.name ? (
              <p id="profile-name-error" className="text-sm text-destructive">
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="profile-email">Email</Label>
            <Input
              id="profile-email"
              name="email"
              type="email"
              value={profile.email ?? ""}
              readOnly
              aria-readonly="true"
              aria-describedby="profile-email-help"
              className="bg-muted/50 text-muted-foreground"
            />
            <p
              id="profile-email-help"
              className="text-xs leading-5 text-muted-foreground"
            >
              Email is tied to your sign-in and cannot be changed here.
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="profile-phone">Phone number</Label>
            <Input
              id="profile-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+1 555 010 1234"
              value={form.phone}
              onChange={(event) => {
                updateField("phone", event.target.value);
              }}
              disabled={isBusy}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={
                fieldErrors.phone ? "profile-phone-error" : undefined
              }
            />
            {fieldErrors.phone ? (
              <p id="profile-phone-error" className="text-sm text-destructive">
                {fieldErrors.phone}
              </p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="profile-dob">Date of birth</Label>
            <Input
              id="profile-dob"
              name="dateOfBirth"
              type="date"
              autoComplete="bday"
              value={form.dateOfBirth}
              onChange={(event) => {
                updateField("dateOfBirth", event.target.value);
              }}
              disabled={isBusy}
              aria-invalid={Boolean(fieldErrors.dateOfBirth)}
              aria-describedby={
                fieldErrors.dateOfBirth ? "profile-dob-error" : undefined
              }
            />
            {fieldErrors.dateOfBirth ? (
              <p id="profile-dob-error" className="text-sm text-destructive">
                {fieldErrors.dateOfBirth}
              </p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="profile-gender">Gender</Label>
            <Select
              value={form.gender}
              disabled={isBusy}
              onValueChange={(value) => {
                if (
                  value === "female" ||
                  value === "male" ||
                  value === "other" ||
                  value === "none"
                ) {
                  updateField("gender", value as ProfileGenderOption);
                }
              }}
            >
              <SelectTrigger
                id="profile-gender"
                className="w-full"
                disabled={isBusy}
              >
                <SelectValue placeholder="Prefer not to say" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Prefer not to say</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="profile-address">Address</Label>
            <Input
              id="profile-address"
              name="address"
              autoComplete="street-address"
              placeholder="City, street, or care address"
              value={form.address}
              onChange={(event) => {
                updateField("address", event.target.value);
              }}
              disabled={isBusy}
              aria-invalid={Boolean(fieldErrors.address)}
              aria-describedby={
                fieldErrors.address ? "profile-address-error" : undefined
              }
            />
            {fieldErrors.address ? (
              <p
                id="profile-address-error"
                className="text-sm text-destructive"
              >
                {fieldErrors.address}
              </p>
            ) : null}
          </div>

          <div className="grid gap-2 sm:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="profile-bio">Bio</Label>
              <span className="font-mono text-xs text-muted-foreground">
                {form.bio.length}/1000
              </span>
            </div>
            <Textarea
              id="profile-bio"
              name="bio"
              rows={4}
              maxLength={1000}
              placeholder="Share a short note about yourself and your care preferences."
              value={form.bio}
              onChange={(event) => {
                updateField("bio", event.target.value);
              }}
              disabled={isBusy}
              aria-invalid={Boolean(fieldErrors.bio)}
              aria-describedby={
                fieldErrors.bio ? "profile-bio-error" : undefined
              }
            />
            {fieldErrors.bio ? (
              <p id="profile-bio-error" className="text-sm text-destructive">
                {fieldErrors.bio}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <p className="max-w-md text-xs leading-5 text-muted-foreground">
            Changes are saved through the WeCare profile API. Role and email
            stay under account administration.
          </p>
          <Button type="submit" disabled={isBusy}>
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            {isSaving ? "Saving changes..." : "Save changes"}
          </Button>
        </div>
      </form>

      <aside className="flex flex-col gap-5">
        <div className="rounded-panel border border-border bg-card p-5">
          <h2 className="text-base font-semibold tracking-tight">
            Profile photo
          </h2>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Avatar className="size-20 rounded-panel border-border">
              {avatarSrc ? (
                <AvatarImage
                  src={avatarSrc}
                  alt={`Profile photo of ${displayName}`}
                />
              ) : null}
              <AvatarFallback className="rounded-panel bg-brand-100 text-lg font-semibold text-brand-800">
                {getProfileInitials(profile.name, profile.email)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{displayName}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {profile.email ?? "No email"}
              </p>
              <RoleBadge role={profile.role} className="mt-2" />
            </div>
          </div>

          <input
            ref={fileInputRef}
            id="profile-photo-input"
            type="file"
            accept={PROFILE_IMAGE_TYPES.join(",")}
            className="sr-only"
            disabled={isBusy}
            onChange={handleFileChange}
          />

          {selectedFile ? (
            <p className="mt-4 truncate text-xs text-muted-foreground">
              Selected:{" "}
              <span className="font-medium text-foreground">
                {selectedFile.name}
              </span>
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus className="size-4" aria-hidden="true" />
              {selectedFile ? "Choose another" : "Choose image"}
            </Button>
            {selectedFile ? (
              <Button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  void handleUpload();
                }}
              >
                {isUploading ? (
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Upload className="size-4" aria-hidden="true" />
                )}
                {isUploading ? "Uploading..." : "Upload image"}
              </Button>
            ) : null}
            {selectedFile && !isUploading ? (
              <Button
                type="button"
                variant="ghost"
                disabled={isBusy}
                onClick={clearSelectedFile}
              >
                Cancel
              </Button>
            ) : null}
          </div>

          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            JPEG, PNG, WEBP, or GIF. Maximum 5 MB. Uploads are processed by
            the WeCare ImgBB integration.
          </p>

          {imageError ? (
            <p
              id="profile-photo-error"
              role="alert"
              className="mt-3 text-sm text-destructive"
            >
              {imageError}
            </p>
          ) : null}

          {imageSuccess ? (
            <p
              role="status"
              className="mt-3 flex items-start gap-2 text-sm font-medium text-brand-800"
            >
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {imageSuccess}
            </p>
          ) : null}
        </div>

        <div className="rounded-panel border border-brand-800 bg-brand-950 p-5 text-brand-50">
          <ShieldCheck className="size-5 text-clay-400" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold tracking-tight">
            Account access
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-brand-50/15 pb-3">
              <dt className="text-brand-50/65">Role</dt>
              <dd>
                <RoleBadge role={profile.role} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-brand-50/65">Status</dt>
              <dd className="font-medium text-brand-50">
                {profile.isActive ? "Active" : "Inactive"}
              </dd>
            </div>
          </dl>
          <p className="mt-4 border-t border-brand-50/15 pt-4 text-xs leading-5 text-brand-50/65">
            Role changes are managed internally. WeCare-Server enforces
            authorization for every profile request.
          </p>
        </div>
      </aside>
    </div>
  );
}
