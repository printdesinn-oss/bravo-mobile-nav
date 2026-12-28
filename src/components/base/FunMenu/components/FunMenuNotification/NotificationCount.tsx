import { ReactNode, useEffect, useRef, useState } from "react";
import { BonusPackageStatuses } from "@/enums";
import { FunMenuNotificationSource } from "@/enums/mobile-nav.enums";
import { useBonusPackages } from "@/hooks/useBonusPackages";
import { useCustomerInbox } from "@/lib/customerio/hooks/useCustomerInbox";

type TCountProps = {
  /** The count is undefined until the source has answered. */
  children: (count?: number) => ReactNode;
};

type TNotificationCountProps = TCountProps & {
  source: FunMenuNotificationSource;
};

/** Bonuses that wait for a press of the player. */
const WAITING_STATUSES: string[] = [BonusPackageStatuses.NeedsActivation, BonusPackageStatuses.ClaimAvailable];

const BonusesCount = ({ children }: TCountProps) => {
  const { data } = useBonusPackages();

  return children(data?.filter(({ status }) => WAITING_STATUSES.includes(status)).length);
};

const InboxCount = ({ children }: TCountProps) => {
  const { unopenedCount, isLoading } = useCustomerInbox();
  const wasLoadingRef = useRef(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // The hook starts with zero messages and "not loading": only the end of a request tells that the count is real.
  useEffect(() => {
    if (wasLoadingRef.current && !isLoading) {
      setIsLoaded(true);
    }

    wasLoadingRef.current = isLoading;
  }, [isLoading]);

  return children(isLoaded ? unopenedCount : undefined);
};

/**
 * Render for logged-in players only: the sources are private requests.
 * Add a source here when the backend gets a count for it.
 */
const NotificationCount = ({ source, children }: TNotificationCountProps) => {
  switch (source) {
    case FunMenuNotificationSource.Bonuses:
      return <BonusesCount>{children}</BonusesCount>;
    case FunMenuNotificationSource.Inbox:
      return <InboxCount>{children}</InboxCount>;
    default:
      return null;
  }
};

export default NotificationCount;
