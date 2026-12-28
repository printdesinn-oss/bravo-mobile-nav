const STATUS = {
  levelName: "VIP 1",
  levelNumber: 1 as number | null,
  progressPercent: 66
};

export const useHeaderVipStatus = (isEnabled: boolean) => ({
  status: isEnabled ? STATUS : null,
  isLoading: false
});
