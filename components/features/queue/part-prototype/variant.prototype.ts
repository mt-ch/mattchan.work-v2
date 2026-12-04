// PROTOTYPE: throwaway. The variants being compared.
export const PROTOTYPE_VARIANTS = ["A", "B", "C"] as const;
export type PrototypeVariant = (typeof PROTOTYPE_VARIANTS)[number];

export const VARIANT_NAMES: Record<PrototypeVariant, string> = {
  A: "Part as merged",
  B: "Track targeting",
  C: "Refined Part",
};
