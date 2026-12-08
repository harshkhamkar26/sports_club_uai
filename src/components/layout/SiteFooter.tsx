import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t-4 border-flare bg-night text-chalk">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="font-display text-3xl font-extrabold uppercase tracking-[0.08em] text-chalk">
              UAI SPORTS CLUB
            </div>
            <p className="font-editorial mt-3 max-w-md text-base text-chalk/80">
              “We don’t just play the game. We build the legacy.”
            </p>
            <p className="mt-4 text-xs uppercase tracking-[0.14em] text-brass">
              Universal AI University · Digital Sports Headquarters
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-chalk/60">
              Provisional wordmark and color tokens are in use until official
              university brand assets arrive.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
              The Club
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-chalk/80">
              <li>
                <Link href="/club" className="hover:text-flare">
                  Origin &amp; Charter
                </Link>
              </li>
              <li>
                <Link href="/legacy" className="hover:text-flare">
                  Leadership Baton &amp; Patron
                </Link>
              </li>
              <li>
                <Link href="/achievements" className="hover:text-flare">
                  Trophy Room &amp; Champions
                </Link>
              </li>
              <li>
                <Link href="/olympics" className="hover:text-flare">
                  UAI Sports Olympics
                </Link>
              </li>
              <li>
                <Link href="/moments" className="hover:text-flare">
                  Moments Archive
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
              Community
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-chalk/80">
              <li>
                <Link href="/alumni" className="hover:text-flare">
                  Alumni Spotlights
                </Link>
              </li>
              <li>
                <Link href="/news" className="hover:text-flare">
                  Newsroom
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-flare">
                  Public Search
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-flare">
                  Member Login
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-flare">
                  Member Verification
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brass">
              University
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-chalk/80">
              <li>
                <a
                  href="https://www.universalai.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-flare"
                >
                  Universal AI University
                </a>
              </li>
              <li>
                <Link href="/portal" className="hover:text-flare">
                  Member Portal
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-flare">
                  Club Administration
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-chalk/15 pt-6 text-xs text-chalk/60 sm:flex-row sm:items-center">
          <span>
            Universal AI University Sports Club · Institutional Record &amp; Archive
          </span>
          <span>UAI Sports Olympics carries an independent club identity.</span>
        </div>
      </div>
    </footer>
  );
}
