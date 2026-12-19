/** Change a value here to switch the version used in every screen. Compare them at /lab. */
export const variantOptions = {
  readinessRing: ["donut", "solid", "gauge", "bar"],
  probabilityBars: ["thick", "thin"],
} as const;

export type ReadinessVariant = (typeof variantOptions.readinessRing)[number];
export type BarsVariant = (typeof variantOptions.probabilityBars)[number];

export const variants: {
  readinessRing: ReadinessVariant;
  probabilityBars: BarsVariant;
} = {
  readinessRing: "donut",
  probabilityBars: "thick",
};
