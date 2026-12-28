import { toggleLanguageMenu } from "@/lib/redux/features/modals/modalsSlice";
import { useAppDispatch } from "@/lib/redux/hook";
import type { LanguageSwitcherSource } from "@/lib/telemetry/enums";

export const LanguageTrigger = ({ source }: { source: LanguageSwitcherSource }) => {
  const dispatch = useAppDispatch();

  return (
    <button
      aria-label="language switcher"
      onClick={() => dispatch(toggleLanguageMenu(source))}
      data-testid="language-trigger"
      style={{ width: 40, height: 40, padding: 8 }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/preview/flags/gb.svg"
        alt=""
        style={{ width: 24, height: 24, borderRadius: 12, objectFit: "cover" }}
      />
    </button>
  );
};
