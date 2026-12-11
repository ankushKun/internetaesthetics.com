// Product events for PostHog. The stub in Base.astro queues them until the library loads; off the live site there is
// no stub, so nothing is sent from dev or previews. Never throws: analytics must not break a page.
type Props = Record<string, unknown>;
type PostHog = { capture?: (event: string, props?: Props) => void };

export const track = (event: string, props: Props = {}) => {
  try {
    (window as unknown as { posthog?: PostHog }).posthog?.capture?.(event, props);
  } catch {}
};

/** Run fn once input pauses, so typing becomes one event, not one per key. */
export const settle = (ms: number) => {
  let t = 0;
  return (fn: () => void) => {
    clearTimeout(t);
    t = window.setTimeout(fn, ms);
  };
};

/** The aesthetic this page is about, if it is an entry page. */
export const entryId = () => document.body.dataset.entry ?? null;
