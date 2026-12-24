/**
 * Pages where outside scripts (ads, affiliate links) must never run: sign-in, bookings, payments, accounts, admin,
 * private links and live game rooms. Google also forbids ads on sign-in, thank-you and other pages without content.
 */
export const PRIVATE_PAGES = /^\/(hi\/)?(admin|partner|account|auth|booking|claim|remove-listing|email|rate|stories\/me|tickets|play\/.+|tv)(\/|$)/;

/** Public, but no ads: the medicine request form (health details), sign-up forms and legal pages. */
const NO_ADS = /^\/(hi\/)?(medicine-delivery-dharamshala|local-guides\/register|luggage-storage\/list-your-service|stories\/share|privacy|terms|cancellation-policy|disclaimer|sitemap-html)(\/|$)/;

export const showsAds = (path: string) => !PRIVATE_PAGES.test(path) && !NO_ADS.test(path);
