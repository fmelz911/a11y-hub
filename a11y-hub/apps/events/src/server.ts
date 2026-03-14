/**
 * Event-Broker — empfängt Events von Identity (und später anderen Services).
 * Team Badfellas. Consumer (Rockstars, Snacks) können GET /api/v1/events abfragen.
 */
import { buildApp } from './app.js';

const start = async () => {
  const app = await buildApp({ logger: true });
  const port = Number(process.env.PORT) || 3002;
  await app.listen({ port, host: '0.0.0.0' });
};

start();
