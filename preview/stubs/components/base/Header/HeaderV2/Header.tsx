import type { THeaderVersionProps } from "../types";

const Header = ({ aside }: THeaderVersionProps) => (
  <header data-testid="header-v2-placeholder">The site renders its own Header V2 here. {aside}</header>
);

export default Header;
