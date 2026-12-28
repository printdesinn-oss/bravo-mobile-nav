import Button from "@/components/common/Button";
import { ButtonHierarchy, ButtonRenderAs, ButtonSize, ButtonTone } from "@/enums";
import { useGlobalConfig } from "@/providers/GlobalConfigProvider";

type TProps = {
  isUserLoggedIn: boolean;
  isMobile: boolean;
  isLoading?: boolean;
};

const HeaderActions = ({ isUserLoggedIn }: TProps) => {
  const { header } = useGlobalConfig();

  if (isUserLoggedIn) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src="/preview/balance.webp"
        alt="Balance"
        height={36}
        width={141}
      />
    );
  }

  return (
    <Button
      as={ButtonRenderAs.Link}
      href={header?.HeaderV2?.signUpButtonHref ?? ""}
      hierarchy={ButtonHierarchy.Primary}
      tone={ButtonTone.Brand}
      size={ButtonSize.Medium}
      style={{ minWidth: 130 }}
      data-testid="sign-up-button"
    >
      {header?.HeaderV2?.signUpButtonText}
    </Button>
  );
};

export default HeaderActions;
