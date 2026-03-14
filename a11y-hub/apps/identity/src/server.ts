/**
 * Identity service — SSO, Registrierung, Login/JWT (Team Badfellas).
 * Contract: ADR-001.
 */
import 'dotenv/config';
import { buildApp } from './app.js';

const start = async () => {
  try {
    const app = await buildApp({ logger: true });
    const port = Number(process.env.PORT) || 3001;
    await app.listen({ port, host: '0.0.0.0' });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
