"use client";

import { createContext, ReactNode, useContext } from "react";
import type { TGlobalConfigData } from "@/config/global-components/types";

const GlobalConfigContext = createContext<TGlobalConfigData>({});

export const GlobalConfigProvider = ({ children, config }: { children: ReactNode; config: TGlobalConfigData }) => {
  const parentConfig = useContext(GlobalConfigContext);

  return <GlobalConfigContext.Provider value={{ ...parentConfig, ...config }}>{children}</GlobalConfigContext.Provider>;
};

export const useGlobalConfig = () => useContext(GlobalConfigContext);
