/** Public origin of the web app (first entry if APP_URL lists several). */
export const getAppUrl = () =>
  (process.env.APP_URL ?? 'https://communityvote.app')
    .split(',')[0]
    .trim()
    .replace(/\/$/, '');
