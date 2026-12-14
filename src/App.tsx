import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ConferenceDetailsPage from "./pages/ConferenceDetailsPage";
import MyRegistrationsPage from "./pages/MyRegistrationsPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ConfirmEmailPage from "./pages/auth/ConfirmEmailPage";
import OrganizerConferencesPage from "./pages/organizer/OrganizerConferencesPage";
import ConferenceFormPage from "./pages/organizer/ConferenceFormPage";

function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="text-sm text-muted-foreground">
        Check the URL or return to the home page.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-95"
      >
        Back to home
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/conferences/:id" element={<ConferenceDetailsPage />} />
        <Route path="/my-registrations" element={<MyRegistrationsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/confirm-email" element={<ConfirmEmailPage />} />
        <Route
          path="/organizer/conferences"
          element={<OrganizerConferencesPage />}
        />
        <Route
          path="/organizer/conferences/new"
          element={<ConferenceFormPage />}
        />
        <Route
          path="/organizer/conferences/:id/edit"
          element={<ConferenceFormPage />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}