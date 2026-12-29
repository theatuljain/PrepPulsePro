/** The admin panel has an address of its own online, so links from it to the website need the full address. */
export const siteUrl = process.env.VERCEL ? "https://www.preppulsepro.com" : "";

/** Students can log in once the Google key is set. Until then every test opens without a login. See next.config.ts. */
export const loginOpen = process.env.LOGIN_OPEN === "1";
