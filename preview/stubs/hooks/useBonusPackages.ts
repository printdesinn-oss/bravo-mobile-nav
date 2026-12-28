import { BonusPackageStatuses } from "@/enums";

const PACKAGES = Array.from({ length: 14 }, (_, index) => ({
  status: index < 12 ? BonusPackageStatuses.ClaimAvailable : BonusPackageStatuses.Wagering
}));

export const useBonusPackages = () => ({ data: PACKAGES });
