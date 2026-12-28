import { MobileSheetSide } from "@/enums/mobile-nav.enums";

export type TSheetMotionContext = {
  panel: HTMLElement;
  scrim: HTMLElement;
  side: MobileSheetSide;
  velocity: number;
  isReopening: boolean;
  onComplete: VoidFunction;
};

export type TSheetMotion = {
  enter: (context: TSheetMotionContext) => void;
  exit: (context: TSheetMotionContext) => void;
};
