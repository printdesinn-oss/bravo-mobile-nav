import { useEffect, useState, useSyncExternalStore } from "react";

const EVENT = "preview-new-message";
const FIRST_COUNT = 3;
const REQUEST_TIME = 300;
let count = FIRST_COUNT;

const subscribe = (onChange: VoidFunction) => {
  window.addEventListener(EVENT, onChange);

  return () => window.removeEventListener(EVENT, onChange);
};

export const addPreviewMessage = () => {
  count += 1;
  window.dispatchEvent(new Event(EVENT));
};

/** Like the original: no messages and "not loading" at first, then a request. */
export const useCustomerInbox = () => {
  const [step, setStep] = useState<"idle" | "loading" | "ready">("idle");
  const messageCount = useSyncExternalStore(
    subscribe,
    () => count,
    () => FIRST_COUNT
  );

  useEffect(() => {
    setStep("loading");

    const timer = setTimeout(() => setStep("ready"), REQUEST_TIME);

    return () => clearTimeout(timer);
  }, []);

  return { unopenedCount: step === "ready" ? messageCount : 0, isLoading: step === "loading" };
};
