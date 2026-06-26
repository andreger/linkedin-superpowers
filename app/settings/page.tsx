import Link from "next/link";
import {
  disconnectGoogleAccount,
  getSettingsPageData,
  saveGoogleSettings,
  saveOpenAISettings,
  testOpenAIConnection,
} from "@/lib/settings/actions";

function StatusBadge({
  configured,
  source,
}: {
  configured: boolean;
  source: "database" | "env" | "none";
}) {
  if (!configured) {
    return (
      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600">
        Not configured
      </span>
    );
  }

  const label = source === "env" ? "Configured (.env)" : "Configured";

  return (
    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
      {label}
    </span>
  );
}

function FlashMessage({
  googleConnected,
  googleError,
  openaiTest,
  openaiTestError,
  openaiModel,
}: {
  googleConnected?: string;
  googleError?: string;
  openaiTest?: string;
  openaiTestError?: string;
  openaiModel?: string;
}) {
  if (openaiTest) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        OpenAI connection successful{openaiModel ? ` (model: ${openaiModel})` : ""}.
      </div>
    );
  }

  if (openaiTestError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        OpenAI connection failed: {openaiTestError}
      </div>
    );
  }

  if (googleConnected) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        Google account connected successfully.
      </div>
    );
  }

  if (googleError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        Google connection failed: {googleError}
      </div>
    );
  }

  return null;
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{
    google_connected?: string;
    google_error?: string;
    openai_test?: string;
    openai_test_error?: string;
    openai_model?: string;
  }>;
}) {
  const params = await searchParams;
  const settings = await getSettingsPageData();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-2 text-zinc-600">
          Configure API keys for AI generation and Google Slides export. Values
          saved here are stored locally in your database.
        </p>
      </div>

      <FlashMessage
        googleConnected={params.google_connected}
        googleError={params.google_error}
        openaiTest={params.openai_test}
        openaiTestError={params.openai_test_error}
        openaiModel={params.openai_model}
      />

      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-zinc-900">OpenAI</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Used to generate presentation outlines and slide content.
            </p>
          </div>
          <StatusBadge
            configured={settings.openai.configured}
            source={settings.openai.source}
          />
        </div>

        <form action={saveOpenAISettings} className="space-y-4">
          <div>
            <label
              htmlFor="apiKey"
              className="mb-1.5 block text-sm font-medium text-zinc-700"
            >
              API key
            </label>
            <input
              id="apiKey"
              name="apiKey"
              type="password"
              autoComplete="off"
              placeholder={
                settings.openai.configured
                  ? "Leave blank to keep current key"
                  : "sk-..."
              }
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="model"
              className="mb-1.5 block text-sm font-medium text-zinc-700"
            >
              Model
            </label>
            <input
              id="model"
              name="model"
              defaultValue={settings.openai.model}
              placeholder="gpt-4o-mini"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Save OpenAI settings
            </button>
            <button
              type="submit"
              formAction={testOpenAIConnection}
              className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Test connection
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-zinc-900">Google OAuth</h2>
            <p className="mt-1 text-sm text-zinc-600">
              App credentials from Google Cloud Console. Required before you can
              connect your Google account.
            </p>
          </div>
          <StatusBadge
            configured={settings.google.oauthConfigured}
            source={settings.google.source}
          />
        </div>

        <form action={saveGoogleSettings} className="space-y-4">
          <div>
            <label
              htmlFor="clientId"
              className="mb-1.5 block text-sm font-medium text-zinc-700"
            >
              Client ID
            </label>
            <input
              id="clientId"
              name="clientId"
              defaultValue={settings.google.clientId}
              placeholder="123456789.apps.googleusercontent.com"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="clientSecret"
              className="mb-1.5 block text-sm font-medium text-zinc-700"
            >
              Client secret
            </label>
            <input
              id="clientSecret"
              name="clientSecret"
              type="password"
              autoComplete="off"
              placeholder={
                settings.google.hasClientSecret
                  ? "Leave blank to keep current secret"
                  : "GOCSPX-..."
              }
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="redirectUri"
              className="mb-1.5 block text-sm font-medium text-zinc-700"
            >
              Redirect URI
            </label>
            <input
              id="redirectUri"
              name="redirectUri"
              defaultValue={settings.google.redirectUri}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <p className="mt-1.5 text-xs text-zinc-500">
              Add this exact URI as an authorized redirect URI in Google Cloud
              Console.
            </p>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Save Google settings
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-zinc-900">Google account</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Connect your Google account to export presentations to Google
              Slides.
            </p>
          </div>
          {settings.google.accountConnected ? (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
              Connected
            </span>
          ) : (
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600">
              Not connected
            </span>
          )}
        </div>

        {settings.google.oauthConfigured ? (
          <div className="flex items-center gap-3">
            {settings.google.accountConnected ? (
              <form action={disconnectGoogleAccount}>
                <button
                  type="submit"
                  className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Disconnect account
                </button>
              </form>
            ) : (
              <Link
                href="/api/google/auth?returnTo=/settings"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Connect Google account
              </Link>
            )}
          </div>
        ) : (
          <p className="text-sm text-amber-800">
            Save your Google OAuth credentials above before connecting your
            account.
          </p>
        )}
      </section>
    </div>
  );
}
