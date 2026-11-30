import Link from "next/link";
import { ErrorFallback } from "@/components/ErrorFallback";
import { AppShell } from "@/components/layout/AppShell";

export default function NotFound() {
  return (
    <AppShell>
      <ErrorFallback
        title="Page not found"
        message="That Wikognito page does not exist."
      />
      <nav className="page seo-content" aria-label="Helpful links">
        <p>
          Try the <Link href="/">daily case</Link>, the <Link href="/archive">archive</Link>, or the{" "}
          <Link href="/dossiers">dossiers</Link>.
        </p>
      </nav>
    </AppShell>
  );
}
