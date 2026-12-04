export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01";

export const dataset = assertValue(
  process.env.NEXT_PUBLIC_SANITY_DATASET,
  "Missing environment variable: NEXT_PUBLIC_SANITY_DATASET",
);

export const projectId = assertValue(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  "Missing environment variable: NEXT_PUBLIC_SANITY_PROJECT_ID",
);

/**
 * GitHub Actions sets this dummy project ID so the app can boot without a
 * real CMS. Queries against it 404, so callers should skip live fetches.
 */
export const isCiSanityPlaceholder = projectId === "ci-project";

/**
 * Fails loudly at import time when a required environment variable is unset.
 *
 * @param v - The value read from the environment.
 * @param errorMessage - Message for the error thrown when `v` is undefined.
 * @returns `v`, narrowed to defined.
 */
function assertValue<T>(v: T | undefined, errorMessage: string): T {
  if (v === undefined) {
    throw new Error(errorMessage);
  }

  return v;
}
