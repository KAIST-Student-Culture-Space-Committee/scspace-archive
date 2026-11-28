import "./globals.css";
import "../../static/css/main.css";
import Header from "@scspace-client/Components/organisms/Header";
import { ReactNode } from "react";
import Providers from "./providers";
import { Grid, } from "@chakra-ui/react";
import ToasterComponent from "@scspace-client/Components/atoms/Toaster";
import LayoutBox from "./padding";
import MatchPredictionHeader from "@scspace-client/Components/organisms/Header/MatchPredictionHeader";
import LoginRedirectHandler from "@scspace-client/Components/atoms/LoginRedirectHandler";
import SessionExpiryHandler from "@scspace-client/Components/atoms/SessionExpiryHandler";

export const metadata = {
  title: "KAIST SCSpace",
  description: "Website for KAIST Student Curture and Space Commitee",
};

export const viewport = {
  width: "device-width",
  initialScale: 1.0,
  maximumScale: 1.0,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="shortcut icon" href="/img/logo.svg" />
        <link
          rel="stylesheet"
          type="text/css"
          href="https://cdn3.devexpress.com/jslib/22.1.4/css/dx.common.css"
        />
        <link
          rel="stylesheet"
          type="text/css"
          href="https://cdn3.devexpress.com/jslib/22.1.4/css/dx.light.css"
        />
      </head>
      <body>
        <Providers>
          <LoginRedirectHandler />
          <SessionExpiryHandler />
          <ToasterComponent />
          <Grid
            width="100dvw"
            height="100dvh"
            direction="column"
            templateRows="auto 1fr"
          >
            <MatchPredictionHeader />
            <LayoutBox>
              {children}
            </LayoutBox>
          </Grid>
        </Providers>
      </body>
    </html>
  );
}
