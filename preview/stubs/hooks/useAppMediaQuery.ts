import { useMediaQuery } from "react-responsive";

export const useAppMediaQuery = () => ({
  isMobile: useMediaQuery({ query: "(max-width: 767px)" })
});
