import { Link } from "react-router-dom";

// EXHIBITIONS, VISIT은 랜딩 페이지의 섹션으로 이동 (state.section을 Landing에서 읽음)
const navItems = [
  { label: "EXHIBITIONS", to: "/", section: "s2" },
  { label: "COLLECTION", to: "/gallery" },
  { label: "VISIT", to: "/", section: "s4" },
  { label: "ABOUT", to: "/map" },
];

export const Header = () => {
  return (
    <header className="main-header fixed top-0 left-0 w-full z-50 transition-all duration-500 ease-in-out">
      <div className="mx-auto px-6 md:px-10 h-18 grid grid-cols-[1fr_auto_1fr] items-center">
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map(({ label, to, section }) => (
            <Link
              key={label}
              to={to}
              state={section ? { section } : undefined}
              className="font-display text-cream/90 text-xs font-semibold tracking-[0.08em] hover:text-cream transition-colors"
            >
              {label}
            </Link>
          ))}
        </nav>

        <Link
          to="/"
          className="col-start-1 md:col-start-2 justify-self-start md:justify-self-center font-display text-cream text-xl font-black tracking-tight hover:opacity-70 transition-opacity"
        >
          AM<span className="text-wine-bright">.</span>
        </Link>

        <div className="col-start-3 flex items-center justify-end gap-4 md:gap-6">
          <button className="whitespace-nowrap font-display text-cream/60 text-xs font-semibold tracking-wide hover:text-cream transition-colors">
            EN / <span className="text-cream">KR</span>
          </button>
          <Link
            to="/tickets"
            className="font-display px-5 py-2 rounded-full border border-cream/70 text-cream text-xs font-semibold tracking-[0.08em] hover:bg-cream hover:text-ink transition-colors duration-300"
          >
            TICKETS
          </Link>
        </div>
      </div>
    </header>
  );
};
