"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Artwork } from "@/lib/supabase/types";

interface ArtworkCardProps {
  artwork: Artwork;
}

export default function ArtworkCard({ artwork }: ArtworkCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <div className="masonry-item">
      <Link href={`/artwork/${artwork.id}`}>
        <article
          className="group cursor-pointer"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className="relative overflow-hidden bg-[#e8e0d8] rounded-sm">
            {!loaded && <div className="shimmer w-full h-64" />}
            <Image
              src={artwork.image_url}
              alt={artwork.title}
              width={600}
              height={800}
              className={`w-full h-auto object-cover transition-all duration-500 ${
                hovered ? "scale-105" : "scale-100"
              } ${loaded ? "opacity-100" : "opacity-0"}`}
              onLoad={() => setLoaded(true)}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            />

            {/* Overlay on hover */}
            <div
              className={`absolute inset-0 bg-[#1c1917]/40 flex items-end transition-opacity duration-300 ${
                hovered ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="p-4 w-full">
                <span className="text-white text-xs tracking-widest uppercase font-light">
                  Bekijk details
                </span>
              </div>
            </div>

            {/* Badges */}
            <div className="absolute top-3 right-3 flex flex-col gap-1.5">
              {artwork.sold && (
                <span className="bg-[#1c1917] text-white text-xs px-2.5 py-1 rounded-full tracking-wide">
                  Verkocht
                </span>
              )}
              {!artwork.sold && !artwork.for_sale && (
                <span className="bg-[#78716c] text-white text-xs px-2.5 py-1 rounded-full tracking-wide">
                  Niet te koop
                </span>
              )}
              {!artwork.sold && artwork.for_sale && (
                <span className="bg-[#c4622d] text-white text-xs px-2.5 py-1 rounded-full tracking-wide">
                  Te koop
                </span>
              )}
            </div>
          </div>

          <div className="mt-3 px-1">
            <h3 className="font-serif text-base font-semibold text-[#1c1917] group-hover:text-[#c4622d] transition-colors leading-snug">
              {artwork.title}
            </h3>
            <div className="flex items-center justify-between mt-1">
              {artwork.medium && (
                <span className="text-xs text-[#78716c] capitalize">
                  {artwork.medium}
                </span>
              )}
              {artwork.for_sale && !artwork.sold && (
                <span className="text-sm font-medium text-[#1c1917] ml-auto">
                  {artwork.price !== null
                    ? `€${artwork.price.toLocaleString("nl-NL")}`
                    : "Prijs op aanvraag"}
                </span>
              )}
            </div>
          </div>
        </article>
      </Link>
    </div>
  );
}
