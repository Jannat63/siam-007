import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getSettings } from "@/lib/site";

export default async function NotFound() {
  const settings = await getSettings();
  return (
    <>
      <Header settings={settings} />
      <main id="content" className="bg-paper py-24 md:py-32">
        <div className="wrap">
          <h1>That page does not exist</h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            The link may be old or mistyped. Try one of these instead.
          </p>
          <ul className="mt-8 space-y-3 text-lg font-semibold">
            <li>
              <Link href="/" className="underline decoration-2 underline-offset-[6px] hover:decoration-mark">
                Home
              </Link>
            </li>
            <li>
              <Link href="/services/" className="underline decoration-2 underline-offset-[6px] hover:decoration-mark">
                Services
              </Link>
            </li>
            <li>
              <Link href="/contact/" className="underline decoration-2 underline-offset-[6px] hover:decoration-mark">
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </main>
      <Footer settings={settings} />
    </>
  );
}
