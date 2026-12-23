"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { useApiAction } from "@/hooks/use-api-action";
import type { ApiResult } from "@/lib/api/types";
import {
  savedSpecialistsService,
  type SavedSpecialist,
} from "@/lib/api/services/saved-specialists.service";

interface SavedLoadData {
  userId: string;
  items: SavedSpecialist[];
}

export interface SavedMutationResult {
  success: boolean;
  error?: string;
  alreadySaved?: boolean;
}

interface SavedSpecialistsContextValue {
  savedSpecialists: SavedSpecialist[];
  isLoading: boolean;
  errorMessage: string | null;
  refresh: () => Promise<void>;
  isSaved: (doctorId: string) => boolean;
  saveDoctor: (doctorId: string) => Promise<SavedMutationResult>;
  removeSaved: (
    input: string | { doctorId?: string | null; savedId?: string }
  ) => Promise<SavedMutationResult>;
}

const EMPTY_SAVED_SPECIALISTS: SavedSpecialist[] = [];

const SavedSpecialistsContext =
  createContext<SavedSpecialistsContextValue | null>(null);

async function loadSavedForUser(
  userId: string
): Promise<ApiResult<SavedLoadData>> {
  const result = await savedSpecialistsService.listMine();

  if (!result.success) {
    return result;
  }

  return {
    ...result,
    data: { userId, items: result.data },
  };
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function SavedSpecialistsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();
  const patientId = user?.role === "patient" ? user.id : null;
  const {
    execute: loadSaved,
    status,
    data,
    error,
  } = useApiAction(loadSavedForUser);

  useEffect(() => {
    if (patientId) {
      void loadSaved(patientId);
    }
  }, [loadSaved, patientId]);

  const savedSpecialists =
    patientId && data && data.userId === patientId
      ? data.items
      : EMPTY_SAVED_SPECIALISTS;

  const isLoading = Boolean(patientId) &&
    (status === "idle" ||
      (status === "loading" && (!data || data.userId !== patientId)));

  const errorMessage =
    patientId && status === "error"
      ? error?.message || "Unable to load your saved specialists."
      : null;

  const savedDoctorIds = useMemo(() => {
    const ids = new Set<string>();
    for (const entry of savedSpecialists) {
      const id = entry.doctorId ?? entry.doctor?.id;
      if (id) {
        ids.add(id);
      }
    }
    return ids;
  }, [savedSpecialists]);

  const refresh = useCallback(async () => {
    if (!patientId) {
      return;
    }
    await loadSaved(patientId);
  }, [loadSaved, patientId]);

  const isSaved = useCallback(
    (doctorId: string) => savedDoctorIds.has(doctorId),
    [savedDoctorIds]
  );

  const saveDoctor = useCallback(
    async (doctorId: string): Promise<SavedMutationResult> => {
      if (!patientId) {
        return {
          success: false,
          error: "Only Patients can save specialists.",
        };
      }

      try {
        const result = await savedSpecialistsService.save(doctorId);

        if (result.success) {
          await loadSaved(patientId);
          return { success: true };
        }

        if (result.error.status === 409) {
          await loadSaved(patientId);
          return { success: true, alreadySaved: true };
        }

        return {
          success: false,
          error: result.error.message || "Unable to save specialist.",
        };
      } catch (error) {
        return {
          success: false,
          error: getErrorMessage(error, "Unable to save specialist."),
        };
      }
    },
    [loadSaved, patientId]
  );

  const removeSaved = useCallback(
    async (
      input: string | { doctorId?: string | null; savedId?: string }
    ): Promise<SavedMutationResult> => {
      if (!patientId) {
        return {
          success: false,
          error: "Only Patients can manage saved specialists.",
        };
      }

      const doctorId = typeof input === "string" ? input : input.doctorId;
      const savedId = typeof input === "string" ? undefined : input.savedId;

      if (!doctorId && !savedId) {
        return {
          success: false,
          error: "Unable to identify the saved specialist to remove.",
        };
      }

      try {
        const result = savedId
          ? await savedSpecialistsService.removeById(savedId)
          : await savedSpecialistsService.removeByDoctorId(doctorId as string);

        if (result.success || result.error.status === 404) {
          await loadSaved(patientId);
          return { success: true };
        }

        return {
          success: false,
          error: result.error.message || "Unable to remove specialist.",
        };
      } catch (error) {
        return {
          success: false,
          error: getErrorMessage(error, "Unable to remove specialist."),
        };
      }
    },
    [loadSaved, patientId]
  );

  const value = useMemo<SavedSpecialistsContextValue>(
    () => ({
      savedSpecialists,
      isLoading,
      errorMessage,
      refresh,
      isSaved,
      saveDoctor,
      removeSaved,
    }),
    [
      savedSpecialists,
      isLoading,
      errorMessage,
      refresh,
      isSaved,
      saveDoctor,
      removeSaved,
    ]
  );

  return (
    <SavedSpecialistsContext.Provider value={value}>
      {children}
    </SavedSpecialistsContext.Provider>
  );
}

export function useSavedSpecialists(): SavedSpecialistsContextValue {
  const context = useContext(SavedSpecialistsContext);

  if (!context) {
    throw new Error(
      "useSavedSpecialists must be used within a SavedSpecialistsProvider"
    );
  }

  return context;
}
