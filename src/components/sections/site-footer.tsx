import Image from "next/image";
import { NAV, whatsappUrl } from "@/lib/links";
import { SITE } from "@/data/site";
import type { Dictionary, Locale } from "@/lib/i18n";

export function SiteFooter({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const link = "inline-block py-2 transition-colors hover:text-amarillo";
  return (
    <footer className="bg-tinta text-papel max-md:pb-(--order-bar)">
      <div className="gutter grid gap-12 pt-16 pb-10 md:grid-cols-[1.6fr_1fr_1fr] md:pt-20">
        <div>
          <Image src="/logo.png" alt={SITE.name} width={112} height={112} className="size-24 rounded-full md:size-28" />
          <p className="mt-6 max-w-sm font-script text-[clamp(1.9rem,3.2vw,2.6rem)] leading-tight text-amarillo">
            {dict.footer.tagline}
          </p>
        </div>

        <nav aria-label={dict.footer.nav}>
          <p className="text-sm text-papel/60">{dict.footer.nav}</p>
          <ul className="mt-3">
            {NAV.map((item) => (
              <li key={item.key}>
                <a href={item.href} className={link}>
                  {dict.nav[item.key]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm text-papel/60">{dict.footer.contact}</p>
          <ul className="mt-3">
            <li>
              <a href={`tel:${SITE.phone}`} className={link}>
                {SITE.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={whatsappUrl(dict.order.whatsappText)} target="_blank" rel="noopener noreferrer" className={link}>
                WhatsApp
              </a>
            </li>
            <li>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={link}>
                {SITE.instagramHandle}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="gutter flex flex-col gap-1 border-t border-papel/15 py-6 text-sm text-papel/60 sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {SITE.name}. {dict.footer.rights}
        </p>
        <p lang={lang}>{dict.footer.madeWith}</p>
      </div>
    </footer>
  );
}
