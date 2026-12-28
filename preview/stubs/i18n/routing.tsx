"use client";

import { ComponentProps } from "react";
import NextLink from "next/link";

export { usePathname, useRouter } from "next/navigation";

export const Link = ({ locale, ...props }: ComponentProps<typeof NextLink> & { locale?: string }) => (
  <NextLink
    {...props}
    hrefLang={locale}
    prefetch={false}
  />
);
