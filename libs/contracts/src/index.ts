// Shared contracts: NATS message patterns/events + transport DTOs.
// Imported by the gateway, the microservices, and the Next.js frontend so the
// whole system shares one source of truth for cross-service communication.
export * from './lib/patterns.js';
export * from './lib/listings.types.js';
export * from './lib/applications.types.js';
