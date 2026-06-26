import Link from "next/link";

const modules = [
  {
    name: "Slides Generator",
    description:
      "Create LinkedIn carousel presentations with AI and export them to Google Slides.",
    href: "/modules/slides-generator",
    available: true,
  },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Personal tools for LinkedIn content. Runs locally on your machine.
        </p>
      </div>

      <div className="grid gap-4">
        {modules.map((mod) => (
          <Link
            key={mod.name}
            href={mod.href}
            className="block rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition hover:border-ring/50 hover:shadow"
          >
            <h2 className="text-lg font-medium">{mod.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{mod.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
