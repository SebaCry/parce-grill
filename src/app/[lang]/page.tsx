import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { OrderBar } from "@/components/order-bar";
import { Hero } from "@/components/sections/hero";
import { Menu } from "@/components/sections/menu";
import { Gallery } from "@/components/sections/gallery";
import { Locations } from "@/components/sections/locations";
import { Order } from "@/components/sections/order";
import { SiteFooter } from "@/components/sections/site-footer";
import { getDictionary, isLocale } from "@/lib/i18n";

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <>
      <SiteHeader dict={dict} lang={lang} />
      {/* La cámara termina dentro de la hamburguesa y sale en la carta: van pegadas. */}
      <main id="contenido">
        <Hero dict={dict} />
        <Menu dict={dict} lang={lang} />
        <Gallery dict={dict} />
        <Locations dict={dict} lang={lang} />
        <Order dict={dict} />
      </main>
      <SiteFooter dict={dict} lang={lang} />
      <OrderBar dict={dict} />
    </>
  );
}
