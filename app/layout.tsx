import type { ReactNode } from "react";
import "@/app/mobile-nav-tokens.css";
import "../preview/theme.css";
import "../preview/preview.scss";

export const metadata = { title: "Bravo mobile navigation V3" };
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="en">
    <body>
      {children}
      <div id="modal-container" />
    </body>
  </html>
);

export default RootLayout;
