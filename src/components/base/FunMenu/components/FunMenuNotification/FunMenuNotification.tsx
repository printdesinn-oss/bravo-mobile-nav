import Bage from "@/components/common/Bage";
import { FunMenuNotificationSource } from "@/enums/mobile-nav.enums";
import NotificationCount from "./NotificationCount";

type TFunMenuNotificationProps = {
  source?: FunMenuNotificationSource;
  isAuthorized: boolean;
  isEditMode: boolean;
  className?: string;
};

const PREVIEW_COUNT = 1;

/** Shown only when the section waits for the player. */
const FunMenuNotification = ({ source, isAuthorized, isEditMode, className }: TFunMenuNotificationProps) => {
  if (!source || source === FunMenuNotificationSource.None || !(isAuthorized || isEditMode)) {
    return null;
  }

  const renderBage = (count?: number) =>
    !!count && (
      <span
        className={className}
        data-motion="pop"
      >
        <Bage value={count} />
      </span>
    );

  return isEditMode ? renderBage(PREVIEW_COUNT) : <NotificationCount source={source}>{renderBage}</NotificationCount>;
};

export default FunMenuNotification;
