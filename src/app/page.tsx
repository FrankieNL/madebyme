import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";
import ArtworkCard from "@/components/ArtworkCard";
import { Artwork } from "@/lib/supabase/types";

export const revalidate = 60;

async function getArtworks(): Promise<Artwork[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("artworks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching artworks:", error);
    return [];
  }
  return data ?? [];
}

export default async function GalleryPage() {
  const artworks = await getArtworks();

  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#1c1917] px-5">
        {/* Decorative background */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#c4622d] rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#c4622d] rounded-full blur-[100px]" />
        </div>

        <div className="relative z-10 text-center max-w-3xl mx-auto pt-20 pb-24">
          <p className="text-[#c4622d] text-xs tracking-[0.3em] uppercase mb-5 font-light">
            Originele Kunst
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-7xl font-bold text-white leading-tight mb-5">
            Made by Me
          </h1>
          <p className="text-[#a8a29e] text-base sm:text-lg md:text-xl leading-relaxed font-light max-w-xl mx-auto mb-10">
            Elk stuk een verhaal. Gemaakt met liefde, passie en een vleugje
            kleur.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="#gallerij"
              className="bg-[#c4622d] text-white px-8 py-4 text-sm tracking-widest uppercase hover:bg-[#a8522a] active:bg-[#a8522a] transition-colors rounded-sm"
            >
              Bekijk de gallerij
            </a>
            <a
              href="#contact"
              className="border border-white/30 text-white px-8 py-4 text-sm tracking-widest uppercase hover:bg-white/10 active:bg-white/10 transition-colors rounded-sm"
            >
              Neem contact op
            </a>
          </div>
        </div>

        {/* Scroll indicator – alleen op grote schermen */}
        <div className="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-2 text-white/40">
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent" />
        </div>
      </section>

      {/* Gallery section */}
      <main id="gallerij" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="flex items-baseline justify-between mb-8 sm:mb-12">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#1c1917]">
              Gallerij
            </h2>
            <p className="text-[#78716c] mt-1 text-sm">
              {artworks.length}{" "}
              {artworks.length === 1 ? "kunstwerk" : "kunstwerken"}
            </p>
          </div>
        </div>

        {artworks.length === 0 ? (
          <div className="text-center py-20 sm:py-32">
            <div className="w-14 h-14 mx-auto mb-5 opacity-20">
              <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
                <rect x="8" y="8" width="48" height="48" rx="4" stroke="#1c1917" strokeWidth="2" />
                <circle cx="24" cy="26" r="5" stroke="#1c1917" strokeWidth="2" />
                <path d="M8 44l14-12 10 10 8-8 16 14" stroke="#1c1917" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <p className="font-serif text-lg sm:text-xl text-[#78716c]">
              Binnenkort komen hier prachtige werken
            </p>
            <p className="text-[#a8a29e] mt-2 text-sm">
              Kom snel terug voor de eerste kunstwerken
            </p>
          </div>
        ) : (
          <div className="masonry-grid">
            {artworks.map((artwork) => (
              <ArtworkCard key={artwork.id} artwork={artwork} />
            ))}
          </div>
        )}
      </main>

      {/* Over mij section */}
      <section id="over" className="bg-[#1c1917] text-white py-16 sm:py-24 px-5">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-10 md:gap-16 items-center">
          {/* Decoratieve cirkel – boven de tekst op mobiel */}
          <div className="flex-none md:order-2">
            <div className="w-32 h-32 sm:w-44 sm:h-44 md:w-64 md:h-64 rounded-full bg-[#c4622d]/20 border border-[#c4622d]/30 flex items-center justify-center">
              <span className="font-serif text-5xl sm:text-6xl md:text-8xl text-[#c4622d] opacity-60">
                ✦
              </span>
            </div>
          </div>
          <div className="flex-1 md:order-1">
            <p className="text-[#c4622d] text-xs tracking-[0.3em] uppercase mb-4">
              Over mij
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold leading-snug mb-5">
              Kunst als passie,<br />niet als plicht
            </h2>
            <p className="text-[#a8a29e] leading-relaxed mb-4 text-sm sm:text-base">
              Ik maak kunst omdat ik het liefde vind. Elk werk dat je hier ziet
              is met aandacht en gevoel gemaakt — in mijn eigen tempo, op mijn
              eigen manier.
            </p>
            <p className="text-[#a8a29e] leading-relaxed text-sm sm:text-base">
              Van schilderijen tot tekeningen, elk stuk is uniek en
              éénmalig beschikbaar.
            </p>
          </div>
        </div>
      </section>

      {/* Contact section */}
      <section id="contact" className="py-16 sm:py-24 px-5 bg-[#f9f7f4]">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-[#c4622d] text-xs tracking-[0.3em] uppercase mb-4">
            Contact
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#1c1917] mb-5">
            Interesse in een werk?
          </h2>
          <p className="text-[#78716c] leading-relaxed mb-8 text-sm sm:text-base">
            Wil je een kunstwerk kopen, meer informatie of gewoon even gedag
            zeggen? Stuur me een berichtje, ik reageer zo snel mogelijk.
          </p>
          <a
            href="mailto:kunst@madebyme.nl"
            className="inline-block bg-[#1c1917] text-white px-8 sm:px-10 py-4 text-sm tracking-widest uppercase hover:bg-[#c4622d] active:bg-[#c4622d] transition-colors rounded-sm w-full sm:w-auto"
          >
            Stuur een mail
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e7e2db] py-6 px-5 text-center">
        <p className="text-[#a8a29e] text-xs sm:text-sm">
          © {new Date().getFullYear()} Modulyx — Alle rechten voorbehouden
        </p>
      </footer>
    </>
  );
}
