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
    <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
      Connect Google to export generated slides.{" "}
      <Link href="/api/google/auth" className="font-medium text-blue-600 hover:text-blue-700">
        Connect Google account
      </Link>
    </div>
  );
}
