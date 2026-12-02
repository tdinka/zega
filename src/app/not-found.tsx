import Link from "next/link";
export default function NotFound() {
  return (
    <div className="page py-20 text-center">
      <p className="font-display text-6xl font-semibold text-navy/20">404</p>
      <h1 className="page-title mt-2">Page not found</h1>
      <p className="mt-2 text-ink-soft">That page doesn't exist. Let's get you back to studying.</p>
      <Link href="/" className="btn-primary mt-6">Go home</Link>
    </div>
  );
}
