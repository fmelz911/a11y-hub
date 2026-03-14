/**
 * Event emission — Identity domain.
 * If EVENT_BROKER_URL is set, POST to Broker; else log only.
 */
import type { IdentityUserRegisteredEvent } from '../types.js';

const BROKER_URL = process.env.EVENT_BROKER_URL || '';

export async function emitUserRegistered(
  event: IdentityUserRegisteredEvent
): Promise<void> {
  if (BROKER_URL) {
    try {
      const res = await fetch(`${BROKER_URL.replace(/\/$/, '')}/api/v1/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'identity.user.registered',
          payload: event,
        }),
      });
      if (!res.ok) {
        console.error('[Event] broker POST failed', res.status, await res.text());
      }
    } catch (err) {
      console.error('[Event] broker POST error', err);
    }
  } else {
    console.log('[Event] identity.user.registered', JSON.stringify(event));
  }
}
