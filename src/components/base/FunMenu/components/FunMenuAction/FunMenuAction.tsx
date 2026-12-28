import { MouseEvent, ReactNode } from "react";
import { CardActionTypes } from "@/config/enums";
import { OpenAction } from "@/enums";
import { useButtonNavigation } from "@/hooks/useButtonNavigation";
import { getOpenAction } from "@/hooks/useCioLinkAction";
import { useRouter } from "@/i18n/routing";
import { useChatwoot } from "@/lib/chatwoot/hooks/useChatwoot";
import { toggleCustomerInbox } from "@/lib/redux/features/modals/modalsSlice";
import { useAppDispatch } from "@/lib/redux/hook";
import { TCardActionTypeSettings } from "@/types/card-action.types";
import { isCardActionInteractive } from "@/utils/cardAction";
import { getRandomGameUrl } from "@/utils/getRandomGameUrl";

type TFunMenuActionProps = {
  children: ReactNode;
  action?: TCardActionTypeSettings;
  className?: string;
  label?: string;
  testId?: string;
  onAction: (event: MouseEvent<HTMLElement>) => void;
};

/** One pressable card. Link, modal and random game come from the builder; "?open=chat" and "?open=inbox" open in place. */
const FunMenuAction = ({ children, action, className, label, testId, onAction }: TFunMenuActionProps) => {
  const { type, url = "", randomGamesUrl = "", randomGamesIds = [] } = action || {};
  const router = useRouter();
  const dispatch = useAppDispatch();
  const navigate = useButtonNavigation(url);
  const { open: openChat } = useChatwoot();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onAction(event);

    if (type === CardActionTypes.RandomGames) {
      const gameUrl = getRandomGameUrl(randomGamesUrl, randomGamesIds);

      if (gameUrl) {
        router.push(gameUrl);
      }

      return;
    }

    if (type !== CardActionTypes.Link) {
      return;
    }

    switch (getOpenAction(url)) {
      case OpenAction.Chat:
        openChat();
        break;
      case OpenAction.Inbox:
        dispatch(toggleCustomerInbox());
        break;
      default:
        navigate(event);
    }
  };

  // Not clickable: no button for a screen reader, no press effect.
  if (!isCardActionInteractive(action)) {
    return (
      <div
        className={className}
        role={label ? "img" : undefined}
        aria-label={label}
        data-testid={testId}
      >
        {children}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      onClick={handleClick}
      data-testid={testId}
    >
      {children}
    </button>
  );
};

export default FunMenuAction;
