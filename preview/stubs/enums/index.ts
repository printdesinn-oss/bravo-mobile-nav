export enum CookieName {
  Token = "token",
  User = "user"
}

export enum Paths {
  Base = "/",
  Login = "/login",
  SignUp = "/signup",
  Edit = "/edit",
  Bonuses = "/bonuses",
  Loyalty = "/loyalty-program",
  Referral = "/referral",
  MyAccountVerification = "/my/verification"
}

export enum QueryParams {
  CategoryId = "categoryId",
  Open = "open"
}

export enum BonusPackageStatuses {
  Wagering = "wagering",
  NeedsActivation = "needs_activation",
  ClaimAvailable = "claim_available"
}

export enum OpenAction {
  Chat = "chat",
  Inbox = "inbox"
}

export enum ToggleType {
  Menu = "menu",
  Search = "search",
  Route = "route"
}

export enum ButtonHierarchy {
  Base = "base",
  Primary = "primary",
  Outline = "outline",
  Ghost = "ghost"
}

export enum ButtonTone {
  Brand = "brand",
  Success = "success"
}

export enum ButtonSize {
  Small = "small",
  Medium = "medium",
  Large = "large"
}

export enum ButtonRenderAs {
  Button = "button",
  Link = "link"
}

export enum AvatarSize {
  Small = 32,
  Medium = 48,
  Large = 80
}
