import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PrivacyPolicy() {
  return (
    <div className="min-h-screen flex flex-col bg-background antialiased">
      <Header />
      <main id="main-content" className="flex-1 container mx-auto max-w-3xl px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Privacy Policy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              Lovable Lab Tools processes your account email address, authentication metadata,
              saved project details (name, description, preview URL, and selected tools), and
              project-sharing permissions solely to provide the workspace service.
            </p>
            <p>
              <strong>Sub-processors &amp; Storage:</strong> Authentication and database records are
              stored with Supabase. Notes and theme preferences are stored locally in your browser
              via <code>localStorage</code> and cleared when you sign out.
            </p>
            <p>
              <strong>Your Rights (GDPR Articles 15 &amp; 17):</strong> You may export a copy of
              your account and project data or delete your stored project data at any time from your
              Profile page.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export function TermsOfUse() {
  return (
    <div className="min-h-screen flex flex-col bg-background antialiased">
      <Header />
      <main id="main-content" className="flex-1 container mx-auto max-w-3xl px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Terms of Use</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              You retain full ownership and intellectual property rights over all notes, project
              descriptions, and generated template documents you create in Lovable Lab Tools.
            </p>
            <p>
              You are responsible for ensuring that URLs loaded in the project previewer are
              legitimate HTTPS sites you are authorised to view. Do not use the service to store
              unlawful content or credentials in plain text.
            </p>
            <p>
              The service is provided on an &ldquo;as is&rdquo; basis without warranty. Generated
              PRDs, SQL schemas, and knowledge base files are local template scaffolds and should be
              reviewed before production use.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export function CookieNotice() {
  return (
    <div className="min-h-screen flex flex-col bg-background antialiased">
      <Header />
      <main id="main-content" className="flex-1 container mx-auto max-w-3xl px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Cookies &amp; Local Storage Notice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              Lovable Lab Tools uses strictly necessary browser storage (<code>localStorage</code>)
              for authentication sessions, your light/dark theme preference, active project
              selection, and local notes.
            </p>
            <p>
              No third-party advertising, tracking cookies, or behavioural analytics scripts are
              loaded by this application.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
