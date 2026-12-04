// Third-party libraries
import "@testing-library/jest-dom/vitest";

// Pin test CMS ids even when CI exports dummy `ci-project` credentials for
// `next build`. Otherwise getters skip `client.fetch` and the unit tests fail.
process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = "test-project";
process.env.NEXT_PUBLIC_SANITY_DATASET = "v2";
