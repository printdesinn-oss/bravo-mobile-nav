import { ReactNode } from "react";
import Button from "@/components/common/Button";

type TProps = { children: ReactNode; copyData: unknown; ariaLabel?: string };

const CopyButton = ({ children, copyData, ariaLabel }: TProps) => (
  <Button
    aria-label={ariaLabel}
    onClick={() => void navigator.clipboard.writeText(String(copyData))}
  >
    {children}
  </Button>
);

export default CopyButton;
