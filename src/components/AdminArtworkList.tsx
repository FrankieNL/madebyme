"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Artwork } from "@/lib/supabase/types";

interface AdminArtworkListProps {
  initialArtworks: Artwork[];
}

export default function AdminArtworkList({
  initialArtworks,
}: AdminArtworkListProps) {
  const [artworks, setArtworks] = useState<Artwork[]>(initialArtworks);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const router = useRouter();

  async function toggleSold(artwork: Artwork) {
    setTogglingId(artwork.id);
    const supabase = createClient();

    const { error } = await supabase
      .from("artworks")
      .update({ sold: !artwork.sold })
      .eq("id", artwork.id);

    if (!error) {
      setArtworks((prev) =>
        prev.map((a) => (a.id === artwork.id ? { ...a, sold: !a.sold } : a))
      );
    }
    setTogglingId(null);
  }

  async function deleteArtwork(artwork: Artwork) {
    if (
      !confirm(
        `Weet je zeker dat je "${artwork.title}" wilt verwijderen? Dit kan niet ongedaan worden gemaakt.`
      )
    )
      return;

    setDeletingId(artwork.id);
    const supabase = createClient();

    // Extract storage path from public URL
    const urlParts = artwork.image_url.split("/artwork-images/");
    if (urlParts[1]) {
      await supabase.storage
        .from("artwork-images")
        .remove([urlParts[1]]);
    }

    const { error } = await supabase
      .from("artworks")
      .delete()
      .eq("id", artwork.id);

    if (!error) {
      setArtworks((prev) => prev.filter((a) => a.id !== artwork.id));
    }
    setDeletingId(null);
    router.refresh();
  }

  if (artworks.length === 0) {
    return (
      <div className="text-center py-20 bg-white border border-[#e7e2db] rounded-sm">
        <p className="font-serif text-xl text-[#78716c]">
          Nog geen werken toegevoegd
        </p>
        <p className="text-[#a8a29e] text-sm mt-2">
          Klik op &quot;Nieuw werk toevoegen&quot; om te beginnen
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {artworks.map((artwork) => (
        <div
          key={artwork.id}
          className={`bg-white border rounded-sm transition-opacity ${
            deletingId === artwork.id ? "opacity-40" : ""
          } border-[#e7e2db]`}
        >
          {/* Top row: thumbnail + info */}
          <div className="flex gap-3 p-3 sm:p-4">
            <div className="flex-none w-14 h-14 sm:w-16 sm:h-16 bg-[#e8e0d8] rounded-sm overflow-hidden">
              <Image
                src={artwork.image_url}
                alt={artwork.title}
                width={64}
                height={64}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-serif font-semibold text-[#1c1917] truncate text-sm sm:text-base">
                {artwork.title}
              </h3>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                {artwork.medium && (
                  <span className="text-xs text-[#78716c] capitalize">{artwork.medium}</span>
                )}
                {artwork.sold ? (
                  <span className="text-xs bg-[#1c1917] text-white px-2 py-0.5 rounded-full">Verkocht</span>
                ) : artwork.for_sale ? (
                  <span className="text-xs bg-[#c4622d]/10 text-[#c4622d] px-2 py-0.5 rounded-full">
                    Te koop{artwork.price !== null ? ` · €${artwork.price.toLocaleString("nl-NL")}` : " · Op aanvraag"}
                  </span>
                ) : (
                  <span className="text-xs bg-[#e7e2db] text-[#78716c] px-2 py-0.5 rounded-full">Niet te koop</span>
                )}
              </div>
            </div>
          </div>

          {/* Bottom row: action buttons – full width on mobile */}
          <div className="border-t border-[#e7e2db] flex">
            <button
              onClick={() => toggleSold(artwork)}
              disabled={togglingId === artwork.id}
              className={`flex-1 text-xs py-3 transition-colors disabled:opacity-50 font-medium ${
                artwork.sold
                  ? "text-[#c4622d] hover:bg-[#c4622d]/5 active:bg-[#c4622d]/10"
                  : "text-[#1c1917] hover:bg-[#1c1917]/5 active:bg-[#1c1917]/10"
              }`}
            >
              {togglingId === artwork.id ? "..." : artwork.sold ? "✓ Beschikbaar maken" : "Markeer verkocht"}
            </button>

            <div className="w-px bg-[#e7e2db]" />

            <a
              href={`/artwork/${artwork.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 text-[#78716c] hover:text-[#1c1917] active:bg-[#f9f7f4] transition-colors flex items-center"
              aria-label="Bekijk op website"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
            </a>

            <div className="w-px bg-[#e7e2db]" />

            <button
              onClick={() => deleteArtwork(artwork)}
              disabled={deletingId === artwork.id}
              aria-label="Verwijderen"
              className="px-4 py-3 text-[#a8a29e] hover:text-red-500 active:bg-red-50 transition-colors disabled:opacity-50"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
