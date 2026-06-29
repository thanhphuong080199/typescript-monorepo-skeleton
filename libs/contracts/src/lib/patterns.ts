// NATS message patterns (request-reply) and event names (pub/sub) shared by the
// gateway and the microservices. Centralising them here guarantees the producer
// and consumer always agree on the channel name.

/** Request-reply patterns handled by the listings-service. */
export const LISTINGS_PATTERNS = {
  findAll: 'listings.findAll',
  findBySlug: 'listings.findBySlug',
} as const;

/** Request-reply patterns handled by the applications-service. */
export const APPLICATIONS_PATTERNS = {
  create: 'applications.create',
  findByJob: 'applications.findByJob',
} as const;

/** Fire-and-forget events (pub/sub). Emitted by one service, consumed by others. */
export const EVENTS = {
  applicationSubmitted: 'application.submitted',
} as const;
