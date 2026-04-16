/**
 * _app.tsx — kept intentionally minimal (the GOOD pattern).
 *
 * Anti-pattern to study (do NOT enable in production):
 *
 *   export App.getInitialProps = async (appCtx) => {
 *     // This runs on EVERY page load AND every client-side navigation.
 *     // It disables Automatic Static Optimization for the entire app.
 *     const globalData = await fetchSomethingSlowHere(); // e.g. 500ms
 *     const appProps = await App.originalGetInitialProps(appCtx);
 *     return { ...appProps, pageProps: { ...appProps.pageProps, globalData } };
 *   };
 *
 * Why it's bad:
 *   1. Every navigation (including <Link> clicks) triggers the slow fetch.
 *   2. Opt-out of static optimization = all pages are SSR by default.
 *   3. Increases TTFB on every page, not just the ones that need the data.
 *
 * See /custom-app-bad and /custom-app-good for a detailed breakdown.
 */

import "@/styles/globals.css";
import type { AppProps } from "next/app";

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
