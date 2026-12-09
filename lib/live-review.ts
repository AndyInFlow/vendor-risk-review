export function isLiveReviewEnabled(): boolean {
  return process.env.NODE_ENV === "development"
    && !process.env.VERCEL
    && process.env.ENABLE_LOCAL_LIVE_REVIEW === "1"
    && Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}
