import { useEffect, useRef } from "react";
import { FunMenuNotificationSource } from "@/enums/mobile-nav.enums";
import NotificationCount from "../FunMenuNotification/NotificationCount";

type TNewEventWatcherProps = {
  source: FunMenuNotificationSource;
  onNewEvent: VoidFunction;
};

type TIncreaseProps = {
  count?: number;
  onIncrease: VoidFunction;
};

const Increase = ({ count, onIncrease }: TIncreaseProps) => {
  const previousCountRef = useRef(count);

  useEffect(() => {
    // The first answer of the source is not news.
    if (count > previousCountRef.current) {
      onIncrease();
    }

    previousCountRef.current = count;
  }, [count, onIncrease]);

  return null;
};

/** Reports when the count of a source grows, also while the menu is closed. */
const NewEventWatcher = ({ source, onNewEvent }: TNewEventWatcherProps) => (
  <NotificationCount source={source}>
    {(count) => (
      <Increase
        count={count}
        onIncrease={onNewEvent}
      />
    )}
  </NotificationCount>
);

export default NewEventWatcher;
