import Link from 'next/link';
import './global.css';

export const metadata = {
  title: {
    default: 'JobBoard — Find your next role',
    template: '%s | JobBoard',
  },
  description:
    'Job board skeleton built with Next.js, NestJS microservices, NATS and Prisma.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="container site-header__inner">
            <Link href="/" className="site-logo">
              JobBoard
            </Link>
            <nav>
              <Link href="/jobs">Browse jobs</Link>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <div className="container">
            Monorepo skeleton — Next.js · NestJS · NATS · Prisma · PostgreSQL
          </div>
        </footer>
      </body>
    </html>
  );
}
