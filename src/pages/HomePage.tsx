import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";

type FeaturedEvent = {
  id: number;
  title: string;
  date: string;
  city: string;
  format: "In person" | "Online" | "Hybrid";
  topic: string;
  price: number;
  spots: number;
  organizer: string;
  gradient: string;
};

const TOPICS = [
  "Design",
  "Technology",
  "Finance",
  "Product",
  "Sustainability",
  "Health",
];

const FEATURED_EVENTS: FeaturedEvent[] = [
  {
    id: 0,
    title: "DesignForward Summit 2027",
    date: "14–16 Mar 2027",
    city: "Warsaw, Poland",
    format: "In person",
    topic: "Design",
    price: 249,
    spots: 62,
    organizer: "Creative Guild PL",
    gradient: "linear-gradient(135deg,#5E3FC9,#9B7BF5)",
  },
  {
    id: 1,
    title: "Cloud Native Days Online",
    date: "22 Feb 2027",
    city: "Online",
    format: "Online",
    topic: "Technology",
    price: 0,
    spots: 320,
    organizer: "CNCF Poland",
    gradient: "linear-gradient(135deg,#0F766E,#5EEAD4)",
  },
  {
    id: 2,
    title: "FinTech Horizons Berlin",
    date: "9–10 Apr 2027",
    city: "Berlin, Germany",
    format: "Hybrid",
    topic: "Finance",
    price: 390,
    spots: 14,
    organizer: "Horizon Events",
    gradient: "linear-gradient(135deg,#B4235E,#F59E8B)",
  },
];

function formatPrice(price: number) {
  return price > 0 ? `€${price}` : "Free";
}

export default function HomePage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [format, setFormat] = useState("All");
  const [date, setDate] = useState("2027-03-14");
  const [notice, setNotice] = useState("");

  function handleSearchOrAction(message: string) {
    setNotice(message);
  }

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center gap-7 border-b border-border bg-card px-6 py-3">
        <Link to="/" className="inline-flex items-center">
          <BrandLogo className="h-9 w-auto text-foreground" />
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-semibold text-muted-foreground md:flex">
          <Link to="/" className="text-primary">
            Discover
          </Link>
          <Link to="/login" className="transition hover:text-primary">
            Conferences
          </Link>
          <Link to="/register" className="transition hover:text-primary">
            Post a conference
          </Link>
          <Link to="/login" className="transition hover:text-primary">
            My dashboard
          </Link>
        </nav>

        <div className="flex-1" />

        <div className="flex items-center gap-2.5">
          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-xl border-[1.5px] border-border bg-transparent px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
          >
            Sign up
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 pt-7 pb-14">
        <section
          className="rounded-3xl p-7 text-white sm:p-12"
          style={{
            background: "linear-gradient(135deg,#5E3FC9,#7956E8 60%,#9B7BF5)",
          }}
        >
          <h1 className="m-0 text-3xl leading-[1.2] font-bold sm:text-[34px]">
            Find your next conference.
            <br />
            Check in now.
          </h1>
          <p className="mt-2.5 max-w-[560px] text-sm font-medium text-white/90">
            Browse in-person, online and hybrid events, book your spot in
            minutes and publish your own.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleSearchOrAction(
                `Search preview (${keyword.trim() || "all topics"}, ${format}, ${date}) — sign in to continue to full conference search.`,
              );
            }}
            className="mt-6 grid grid-cols-1 gap-2 rounded-2xl bg-card p-2.5 text-foreground lg:grid-cols-[2fr_1.2fr_1fr_auto]"
          >
            <label className="flex flex-col gap-1 rounded-[10px] border-[1.5px] border-border bg-card px-3 py-1.5 focus-within:border-primary">
              <span className="text-[11px] font-semibold text-muted-foreground">
                Keyword or topic
              </span>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="e.g. UX design, cloud, AI"
                className="w-full border-0 bg-transparent text-sm outline-none"
              />
            </label>

            <label className="flex flex-col gap-1 rounded-[10px] border-[1.5px] border-border bg-card px-3 py-1.5 focus-within:border-primary">
              <span className="text-[11px] font-semibold text-muted-foreground">
                Location
              </span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full border-0 bg-transparent text-sm outline-none"
              >
                <option value="All">All</option>
                <option value="In person">In person</option>
                <option value="Online">Online</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 rounded-[10px] border-[1.5px] border-border bg-card px-3 py-1.5 focus-within:border-primary">
              <span className="text-[11px] font-semibold text-muted-foreground">
                Date
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border-0 bg-transparent text-sm outline-none"
              />
            </label>

            <button
              type="submit"
              className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
            >
              Search
            </button>
          </form>
        </section>

        {notice && (
          <div
            role="status"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-xs font-semibold text-foreground"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="cursor-pointer rounded-xl bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground"
            >
              Go to Sign in
            </button>
          </div>
        )}

        <h2 className="mt-7 mb-3.5 text-[22px] font-bold">Browse by topic</h2>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() =>
                handleSearchOrAction(
                  `Topic selected: ${topic}. Sign in or create an account to manage conferences.`,
                )
              }
              className="cursor-pointer rounded-full border-[1.5px] border-border bg-card px-3.5 py-1.5 text-[13px] font-semibold text-foreground transition hover:border-primary hover:bg-secondary hover:text-primary"
            >
              {topic}
            </button>
          ))}
        </div>

        <h2 className="mt-7 mb-3.5 text-[22px] font-bold">
          Featured conferences
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {FEATURED_EVENTS.map((event) => (
            <article
              key={event.id}
              onClick={() => navigate("/login")}
              className="cursor-pointer overflow-hidden rounded-[18px] border border-border bg-card transition duration-150 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(94,63,201,0.14)]"
            >
              <div
                className="flex h-[150px] items-end p-3 text-xs font-bold text-white"
                style={{ background: event.gradient }}
              >
                {event.topic}
              </div>
              <div className="p-5">
                <div className="flex flex-wrap gap-1.5">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      event.spots < 20
                        ? "bg-[#FDF0DA] text-[#C77A0A] dark:bg-[#40300F]"
                        : "bg-secondary text-primary"
                    }`}
                  >
                    {event.format}
                  </span>
                  {event.spots < 20 && (
                    <span className="inline-block rounded-full bg-[#FDF0DA] px-2.5 py-0.5 text-[11px] font-semibold text-[#C77A0A] dark:bg-[#40300F]">
                      Only {event.spots} left
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 text-base font-semibold">
                  {event.title}
                </h3>
                <div className="text-xs text-muted-foreground">
                  {event.date} · {event.city}
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <b className="font-bold">{formatPrice(event.price)}</b>
                  <span className="text-xs text-muted-foreground">
                    by {event.organizer}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[18px] bg-secondary p-5">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Organising a conference?
            </h3>
            <span className="text-sm text-muted-foreground">
              Publish your listing, sell tickets and track registrations in one
              place.
            </span>
          </div>
          <Link
            to="/register"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
          >
            Post a conference
          </Link>
        </div>
      </main>

      <footer className="pb-6 text-center text-xs text-muted-foreground">
        © 2027 Check In Now ·{" "}
        <Link to="/confirm-email" className="underline hover:text-primary">
          Confirm email
        </Link>
      </footer>
    </div>
  );
}