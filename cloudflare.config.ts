import { defineConfig, defineWorker } from 'cf/config';

export default defineConfig({
  accountId: 'ac881ac39e2d61290a9eab1414ec3131',
  worker: defineWorker({
    name: 'team401-docs',
    // The docs are private. These stay off so the site has no address without a login.
    // See "Going live" in the README before turning on a domain.
    workersDev: false,
    previewUrls: false,
    compatibilityDate: '2026-11-28',
    assets: {
      htmlHandling: 'force-trailing-slash',
      notFoundHandling: '404-page',
    },
  }),
});
