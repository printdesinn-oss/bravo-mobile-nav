import { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import clsx from "clsx";
import { ButtonHierarchy, ButtonRenderAs, ButtonSize, ButtonTone } from "@/enums";
import { Link } from "@/i18n/routing";
import styles from "./button.module.scss";

type TBase = {
  hierarchy?: ButtonHierarchy;
  tone?: ButtonTone;
  size?: ButtonSize;
};
type TAsButton = TBase &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    as?: ButtonRenderAs.Button;
    href?: never;
  };
type TAsLink = TBase &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    as: ButtonRenderAs.Link;
    href: string;
  };

const Button = ({ hierarchy = ButtonHierarchy.Base, tone, size, className, ...props }: TAsButton | TAsLink) => {
  const classNames = clsx(styles.button, styles[hierarchy], tone && styles[tone], size && styles[size], className);

  if (props.as === ButtonRenderAs.Link) {
    const { as: _as, ...linkProps } = props;

    return (
      <Link
        className={classNames}
        {...linkProps}
      />
    );
  }

  const { as: _as, ...buttonProps } = props as TAsButton;

  return (
    <button
      className={classNames}
      {...buttonProps}
    />
  );
};

export default Button;
