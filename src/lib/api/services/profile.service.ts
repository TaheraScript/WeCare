import { apiClient } from "../client";
import type {
  Profile,
  ProfileImageResponse,
  ProfileImageUploadResult,
  ProfileResponse,
  ProfileUpdateInput,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

function toImageResult(
  response: ProfileImageResponse
): ProfileImageUploadResult {
  return {
    profile: response.profile,
    profileImageUrl: response.profileImageUrl,
    message: response.message,
  };
}

export const profileService = {
  getMine(options?: ApiServiceOptions): Promise<ApiResult<Profile>> {
    return mapApiResult(
      apiClient.get<ProfileResponse>("/v1/profile", options),
      (response) => response.profile
    );
  },

  getByUserId(
    userId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Profile>> {
    return mapApiResult(
      apiClient.get<ProfileResponse>(
        `/v1/profile/${encodeURIComponent(userId)}`,
        options
      ),
      (response) => response.profile
    );
  },

  updateMine(
    input: ProfileUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Profile>> {
    return mapApiResult(
      apiClient.patch<ProfileResponse>(
        "/v1/profile",
        input,
        options
      ),
      (response) => response.profile
    );
  },

  updateByUserId(
    userId: string,
    input: ProfileUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Profile>> {
    return mapApiResult(
      apiClient.patch<ProfileResponse>(
        `/v1/profile/${encodeURIComponent(userId)}`,
        input,
        options
      ),
      (response) => response.profile
    );
  },

  uploadMineImage(
    image: File | Blob,
    options?: ApiServiceOptions
  ): Promise<ApiResult<ProfileImageUploadResult>> {
    const body = new FormData();
    body.append("image", image);

    return mapApiResult(
      apiClient.post<ProfileImageResponse>(
        "/v1/profile/image",
        body,
        options
      ),
      toImageResult
    );
  },

  uploadImageByUserId(
    userId: string,
    image: File | Blob,
    options?: ApiServiceOptions
  ): Promise<ApiResult<ProfileImageUploadResult>> {
    const body = new FormData();
    body.append("image", image);

    return mapApiResult(
      apiClient.post<ProfileImageResponse>(
        `/v1/profile/${encodeURIComponent(userId)}/image`,
        body,
        options
      ),
      toImageResult
    );
  },
};
