/** Change a value here to switch the version used in every screen. Compare them at /lab. */
export const variantOptions = {
  readinessRing: ["donut", "solid", "gauge", "bar"],
  probabilityBars: ["thick", "thin"],
  feedbackCard: ["expanded", "compact"],
} as const;

export type ReadinessVariant = (typeof variantOptions.readinessRing)[number];
export type BarsVariant = (typeof variantOptions.probabilityBars)[number];
export type FeedbackVariant = (typeof variantOptions.feedbackCard)[number];

export const variants: {
  readinessRing: ReadinessVariant;
  probabilityBars: BarsVariant;
  feedbackCard: FeedbackVariant;
} = {
  readinessRing: "donut",
  probabilityBars: "thick",
  feedbackCard: "expanded",
};
