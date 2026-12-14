import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine, isMainModule } from '@angular/ssr/node';
import express from 'express';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import bootstrap from './main.server';
import { api, cardLead, cardPage, cardVcard, leadBody, menuJson, menuPage, nfcRedirect } from './server/api';
import { tvPage } from './server/tv-api';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');
const indexHtml = join(serverDistFolder, 'index.server.html');

const app = express();
const commonEngine = new CommonEngine();

app.set('trust proxy', true);
app.disable('x-powered-by');

/**
 * API für Kontaktformular, Shop und Admin-Portal (siehe src/server/api.ts)
 * und die Kurzlinks der NFC-Karten: /r/<name> → hinterlegtes Ziel.
 */
app.use('/api', api);
app.get('/r/:slug', nfcRedirect);
app.get('/k/:slug', cardPage);
app.get('/m/:slug', menuPage);
app.get('/m/:slug/karte.json', menuJson);
app.get('/tv/:slug/:n', tvPage);
app.get('/k/:slug/kontakt.vcf', cardVcard);
app.post('/k/:slug/kontakt', leadBody, cardLead);

/**
 * Serve static files from /browser
 */
app.get(
  '**',
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: 'index.html'
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.get('**', (req, res, next) => {
  const { protocol, originalUrl, baseUrl, headers } = req;

  commonEngine
    .render({
      bootstrap,
      documentFilePath: indexHtml,
      url: `${protocol}://${headers.host}${originalUrl}`,
      publicPath: browserDistFolder,
      providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
    })
    .then((html) => res.send(html))
    .catch((err) => next(err));
});

/**
 * Start the server if this module is the main entry point.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export default app;
