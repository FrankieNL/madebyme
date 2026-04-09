import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Artwork } from "@/lib/supabase/types";

export const revalidate = 60;

async function getArtwork(id: string): Promise<Artwork | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("artworks")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

export default async function ArtworkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const artwork = await getArtwork(id);

  if (!artwork) notFound();

  const formattedDate = new Intl.DateTimeFormat("nl-NL", {
    year: "numeric",
    month: "long",
  }).format(new Date(artwork.created_at));

  return (
    <>
      <Navbar />

      <main className="min-h-screen pt-16 bg-[#f9f7f4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          {/* Back button */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#78716c] hover:text-[#1c1917] transition-colors text-sm tracking-wide mb-8 group py-1"
          >
            <svg
              className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Terug naar gallerij
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20">
            {/* Image */}
            <div className="relative">
              <div className="lg:sticky lg:top-24">
                <div className="relative overflow-hidden bg-[#e8e0d8] rounded-sm shadow-xl">
                  <Image
                    src={artwork.image_url}
                    alt={artwork.title}
                    width={800}
                    height={1000}
                    className="w-full h-auto object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                  {artwork.sold && (
                    <div className="absolute top-3 right-3 bg-[#1c1917] text-white text-xs px-3 py-1.5 rounded-full tracking-wide">
                      Verkocht
                    </div>
                  )}
                </div>
                {(artwork.width_cm || artwork.height_cm) && (
                  <p className="text-center text-[#78716c] text-xs mt-3">
                    {artwork.width_cm && artwork.height_cm
                      ? `${artwork.width_cm} × ${artwork.height_cm} cm`
                      : artwork.width_cm
                        ? `Breedte: ${artwork.width_cm} cm`
                        : `Hoogte: ${artwork.height_cm} cm`}
                  </p>
                )}
              </div>
            </div>

            {/* Details */}
            <div className="flex flex-col justify-center">
              {artwork.category && (
                <span className="text-[#c4622d] text-xs tracking-[0.2em] uppercase mb-2 block">
                  {artwork.category}
                </span>
              )}

              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#1c1917] leading-tight mb-3">
                {artwork.title}
              </h1>

              {artwork.medium && (
                <p className="text-[#78716c] text-sm mb-5 capitalize">
                  {artwork.medium}
                </p>
              )}

              {/* Price */}
              {artwork.for_sale && !artwork.sold && (
                <div className="bg-[#f0e8df] border border-[#e7e2db] rounded-sm p-4 sm:p-5 mb-6">
                  <p className="text-xs text-[#78716c] tracking-wide uppercase mb-1">Prijs</p>
                  <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#1c1917]">
                    {artwork.price !== null
                      ? `€${artwork.price.toLocaleString("nl-NL")}`
                      : "Op aanvraag"}
                  </p>
                  <p className="text-xs text-[#78716c] mt-2">Inclusief certificaat van echtheid</p>
                </div>
              )}

              {artwork.sold && (
                <div className="bg-[#1c1917] text-white rounded-sm p-4 sm:p-5 mb-6">
                  <p className="text-xs text-white/60 tracking-wide uppercase mb-1">Status</p>
                  <p className="font-serif text-xl font-semibold">Verkocht</p>
                  <p className="text-sm text-white/60 mt-1">Dit werk heeft een nieuw thuis gevonden</p>
                </div>
              )}

              {/* Description */}
              {artwork.description && (
                <div className="mb-6">
                  <h2 className="text-xs text-[#78716c] tracking-[0.2em] uppercase mb-3">Over dit werk</h2>
                  <p className="text-[#1c1917] leading-relaxed text-sm sm:text-base">
                    {artwork.description}
                  </p>
                </div>
              )}

              {/* Details list */}
              <div className="border-t border-[#e7e2db] pt-5 mb-6 space-y-3">
                {artwork.medium && (
                  <div className="flex justify-between text-sm py-0.5">
                    <span className="text-[#78716c]">Techniek</span>
                    <span className="text-[#1c1917] capitalize">{artwork.medium}</span>
                  </div>
                )}
                {artwork.width_cm && artwork.height_cm && (
                  <div className="flex justify-between text-sm py-0.5">
                    <span className="text-[#78716c]">Afmetingen</span>
                    <span className="text-[#1c1917]">{artwork.width_cm} × {artwork.height_cm} cm</span>
                  </div>
                )}
                <div className="flex justify-between text-sm py-0.5">
                  <span className="text-[#78716c]">Gemaakt in</span>
                  <span className="text-[#1c1917] capitalize">{formattedDate}</span>
                </div>
                <div className="flex justify-between text-sm py-0.5">
                  <span className="text-[#78716c]">Uniek stuk</span>
                  <span className="text-[#1c1917]">Ja, éénmalig</span>
                </div>
              </div>

              {/* CTA */}
              {artwork.for_sale && !artwork.sold && (
                <a
                  href={`mailto:kunst@madebyme.nl?subject=Interesse in: ${encodeURIComponent(artwork.title)}`}
                  className="w-full bg-[#1c1917] text-white text-center py-4 text-sm tracking-widest uppercase hover:bg-[#c4622d] active:bg-[#c4622d] transition-colors rounded-sm"
                >
                  Interesse? Stuur een mail
                </a>
              )}

              {!artwork.for_sale && !artwork.sold && (
                <p className="text-center text-[#78716c] text-sm py-4 border border-[#e7e2db] rounded-sm">
                  Dit werk is niet te koop
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#e7e2db] py-6 px-5 text-center bg-[#f9f7f4]">
        <p className="text-[#a8a29e] text-xs sm:text-sm">
          © {new Date().getFullYear()} Modulyx — Alle rechten voorbehouden
        </p>
      </footer>
    </>
  );
}
