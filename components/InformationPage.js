import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function InformationPage({ title, intro, sections, updated, service = false }) {
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar currentPage={service ? "Services" : ""} />
      <main className="mx-auto max-w-4xl px-6 pb-24 pt-36 md:pt-44">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
          {service ? "Services / Customer messaging" : "AivoraNext / Legal"}
        </p>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight md:text-6xl">{title}</h1>
        {updated && <p className="mt-4 text-sm text-gray-400">Last updated {updated}</p>}
        <p className="mb-12 mt-6 max-w-2xl text-xl leading-8 text-gray-300">{intro}</p>
        {sections.map(([heading, body]) => (
          <section key={heading} className="grid gap-4 border-t border-white/15 py-8 md:grid-cols-3 md:gap-8">
            <h2 className="text-xl font-semibold">{heading}</h2>
            <div className="leading-7 text-gray-300 md:col-span-2 [&_a]:text-blue-300 [&_a]:underline">{body}</div>
          </section>
        ))}
        <div className="flex flex-wrap items-center gap-6 border-t border-white/15 pt-8">
          {service && <Link href="/contact" className="bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700">Discuss a WhatsApp pilot</Link>}
          <a className="text-blue-300 underline" href="mailto:info@aivoranext.com">info@aivoranext.com</a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
