import { useEffect } from "react";
import { useTelemetry } from "./TelemetryProvider";

type TOptions = {
  isOpen: boolean;
  openEvent: string;
  closeEvent: string;
  screenName: string;
  properties?: Record<string, unknown>;
};

export const useTrackTelemetryPopupView = ({ isOpen, openEvent, closeEvent, screenName, properties }: TOptions) => {
  const { trackEvent } = useTelemetry();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    void trackEvent({ eventType: openEvent, screenName, properties });

    return () => void trackEvent({ eventType: closeEvent, screenName, properties });
  }, [isOpen, openEvent, closeEvent, screenName, properties, trackEvent]);
};
