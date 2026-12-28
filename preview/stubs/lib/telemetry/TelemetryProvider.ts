type TEvent = { eventType: string } & Record<string, unknown>;

declare global {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Window {
    previewEvents?: TEvent[];
  }
}

const trackEvent = async (event: TEvent): Promise<void> => {
  window.previewEvents = [...(window.previewEvents ?? []), event];
};

export const useTelemetry = () => ({ trackEvent });
