import Link from 'next/link';

export default function HomePage() {
  return (
    <section className="hero">
      <h1>Find your next role</h1>
      <p>
        A minimal job board demonstrating an enterprise TypeScript monorepo:
        Next.js SSR frontend, NestJS API gateway, and NATS-connected
        microservices with a database per service.
      </p>
      <Link href="/jobs" className="button">
        Browse open positions
      </Link>
    </section>
  );
}
