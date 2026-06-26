import Link from "next/link";

export function GoogleConnectBanner({ connected }: { connected: boolean }) {
  if (connected) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        Google account connected. Presentations will be exported to Google Slides.
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-muted px-4 py-3 text-sm text-muted-foreground">
      Connect Google to export generated slides.{" "}
      <Link
        href="/api/google/auth"
        className="font-medium text-primary hover:text-primary/90"
      >
        Connect Google account
      </Link>
    </div>
  );
}
