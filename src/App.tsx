import { BrowserRouter, Link, Route, Routes } from "react-router-dom";

function HomePage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col justify-center gap-6 p-6">
      <h1 className="text-3xl font-semibold">CheckInNow</h1>
      <p>Title</p>

      <nav aria-label="Nawigacja" className="flex flex-wrap gap-4">
        <Link to="/login">Logowanie</Link>
        <Link to="/register">Rejestracja</Link>
        <Link to="/confirm-email">Potwierdzenie e-maila</Link>
      </nav>
    </main>
  );
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col justify-center gap-4 p-6">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p>To be implemented</p>
      <Link to="/">Wróć do strony głównej</Link>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col justify-center gap-4 p-6">
      <h1 className="text-3xl font-semibold">Nie znaleziono strony</h1>
      <Link to="/">Wróć do strony głównej</Link>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/login"
          element={<PlaceholderPage title="Logowanie" />}
        />
        <Route
          path="/register"
          element={<PlaceholderPage title="Rejestracja" />}
        />
        <Route
          path="/confirm-email"
          element={<PlaceholderPage title="Potwierdzenie e-maila" />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
