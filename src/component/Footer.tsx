export function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="w-full bg-ink text-cream">
      <div className="mx-auto px-6 md:px-10 pt-14 pb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-10 border-b border-cream/15">
          <p className="text-sm font-medium">새 전시 소식을 가장 먼저 받아보세요.</p>

          <div className="flex flex-wrap gap-8 font-display text-xs font-semibold tracking-[0.08em] text-cream/80">
            <a href="#" className="hover:text-cream transition-colors">PRIVACY</a>
            <a href="#" className="hover:text-cream transition-colors">TERMS</a>
            <a href="#" className="hover:text-cream transition-colors">CONTACT</a>
            <button onClick={scrollToTop} className="hover:text-cream transition-colors">
              BACK TO TOP ↑
            </button>
          </div>
        </div>

        <h2 className="font-display font-black uppercase whitespace-nowrap leading-[0.85] tracking-[-0.04em] text-[12.5vw] mt-10">
          Art Museum<span className="text-wine-bright">.</span>
        </h2>
        <p className="text-xs text-cream/50 mt-6">© 2026 Art Museum. All rights reserved.</p>
      </div>
    </footer>
  );
}
