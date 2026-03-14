/**
 * A11y Match (Rockstars) — Trust Center, Profile, Projektbörse, Marktplatz.
 */
import 'dotenv/config';
import { buildApp } from './app.js';

const start = async () => {
  const app = await buildApp({ logger: true });
  const port = Number(process.env.PORT) || 3003;
  await app.listen({ port, host: '127.0.0.1' });
};

start();
