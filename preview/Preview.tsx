"use client";

import { useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import { Provider } from "react-redux";
import HeaderV3 from "@/components/base/Header/HeaderV3";
import MobileNavigationV3 from "@/components/base/MobileNavigation/MobileNavigationV3";
import SidebarV3 from "@/components/base/Sidebar/SidebarV3";
import { addPreviewMessage } from "@/lib/customerio/hooks/useCustomerInbox";
import { createStore } from "@/lib/redux/store";
import { GlobalConfigProvider } from "@/providers/GlobalConfigProvider";
import { createPreviewConfig, PREVIEW_USER } from "./config";

type TPreviewProps = {
  who: string;
  isEditMode: boolean;
  hasOpenPreview: boolean;
  hasAllRows: boolean;
};

const VISITORS = ["guest", "returning", "player"];

const setVisitorCookies = (who: string) => {
  const isReturning = who === "returning";

  if (typeof document !== "undefined") {
    const user = encodeURIComponent(
      JSON.stringify({ id: 1, email: PREVIEW_USER.email, firstName: PREVIEW_USER.firstName })
    );

    document.cookie = `user=${isReturning ? user : ""}; path=/; max-age=${isReturning ? 3600 : 0}`;
    document.cookie = `preview-who=${who}; path=/`;
  }
};

const Preview = ({ who, isEditMode, hasOpenPreview, hasAllRows }: TPreviewProps) => {
  const [store] = useState(() => {
    setVisitorCookies(who);

    return createStore(who === "player" ? PREVIEW_USER : null);
  });
  const config = createPreviewConfig({
    isEditMode,
    hasOpenPreview,
    isPlayer: who === "player",
    hasAllRows
  });

  return (
    <NextIntlClientProvider locale="en-GB">
      <Provider store={store}>
        <GlobalConfigProvider config={config}>
          <div className="layout-wrapper">
            <HeaderV3 />
            <SidebarV3 />
            <main id="main-layout">
              <nav className="visitors">
                {VISITORS.map((visitor) => (
                  <a
                    key={visitor}
                    href={`?who=${visitor}`}
                    aria-current={visitor === who}
                  >
                    {visitor}
                  </a>
                ))}
              </nav>
              {who === "player" && (
                <button
                  type="button"
                  className="new-event"
                  onClick={addPreviewMessage}
                  data-testid="new-event"
                >
                  New event
                </button>
              )}
              {Array.from({ length: 8 }, (_, index) => (
                <div
                  key={index}
                  className="placeholder"
                />
              ))}
              <p>End of page</p>
            </main>
            <MobileNavigationV3 />
          </div>
        </GlobalConfigProvider>
      </Provider>
    </NextIntlClientProvider>
  );
};

export default Preview;
