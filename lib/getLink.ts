// Where ahiver.com/get sends a visitor. iPhones and iPads go to the App Store,
// Android phones to Google Play, and everything else opens the web app. Campaign tags are passed on to the web app so
// PostHog can tell where visitors came from. iPads that report themselves as a
// Mac can't be told apart on the server, so they get the web app, which works.

export const APP_STORE_URL = "https://apps.apple.com/app/ahiver/id6838635607";
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.ahiver.app";
export const WEB_APP_URL = "https://app.ahiver.com/";
const PASS_ON = /^(utm_[a-z]+|fbclid|gclid|ttclid)$/;

export const isAppleMobile = (userAgent: string) => /iPhone|iPad|iPod/i.test(userAgent);
export const isAndroid = (userAgent: string) => /Android/i.test(userAgent);

export function getLinkDestination(userAgent: string, params: URLSearchParams): string {
  if (isAppleMobile(userAgent)) return APP_STORE_URL;
  if (isAndroid(userAgent)) {
    // Play reads utm_* from the referrer parameter for its install reports.
    const tags = new URLSearchParams();
    params.forEach((value, key) => { if (/^utm_[a-z]+$/.test(key)) tags.set(key, value); });
    const ref = tags.toString();
    return ref ? `${PLAY_STORE_URL}&referrer=${encodeURIComponent(ref)}` : PLAY_STORE_URL;
  }
  const url = new URL(WEB_APP_URL);
  params.forEach((value, key) => {
    if (PASS_ON.test(key)) url.searchParams.set(key, value);
  });
  return url.toString();
}
