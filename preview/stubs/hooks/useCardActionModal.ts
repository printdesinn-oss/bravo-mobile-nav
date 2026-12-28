import { useState } from "react";
import type { TCardWithAction } from "@/types/card-action.types";

type TOptions<TCard> = {
  cards?: TCard[];
  onOpen?: (card: TCard) => void;
  onClose?: VoidFunction;
};

export const useCardActionModal = <TCard extends TCardWithAction>({ onOpen, onClose }: TOptions<TCard>) => {
  const [activeCard, setActiveCard] = useState<TCard | null>(null);

  return {
    isModalVisible: !!activeCard,
    modalData: {
      title: activeCard?.actionTypeSettings?.modalTitle,
      description: activeCard?.actionTypeSettings?.modalDescription
    },
    openModal: (card: TCard) => {
      setActiveCard(card);
      onOpen?.(card);
    },
    closeModal: () => {
      setActiveCard(null);
      onClose?.();
    }
  };
};
