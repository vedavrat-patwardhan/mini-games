import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl flex-1 px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-fg">Privacy</h1>
      <div className="mt-6 max-w-prose space-y-4 text-sm leading-relaxed text-muted">
        <p>
          This site offers casual mini-games. You may enter a display name when
          submitting a score to a public leaderboard. Names and scores are stored
          in a database to display rankings.
        </p>
        <p>
          We do not require an account or password. Do not submit personal data
          in the name field.
        </p>
        <p>
          If third-party advertising (such as Google AdSense) is enabled, those
          providers may use cookies or similar technologies according to their
          own policies. You can manage ad personalization in your Google account
          settings.
        </p>
        <p>
          For questions, contact the site operator at the email you publish on
          your domain&apos;s contact page once live.
        </p>
      </div>
    </main>
  );
}
