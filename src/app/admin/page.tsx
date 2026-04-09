import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";
import AdminArtworkList from "@/components/AdminArtworkList";

export default async function AdminDashboard() {
  const loggedIn = await getSession();
  if (!loggedIn) redirect("/admin/login");

  const supabase = await createClient();

  const { data: artworks } = await supabase
    .from("artworks")
    .select("*")
    .order("created_at", { ascending: false });

  const totalWorks = artworks?.length ?? 0;
  const forSale = artworks?.filter((a) => a.for_sale && !a.sold).length ?? 0;
  const sold = artworks?.filter((a) => a.sold).length ?? 0;

  return (
    <div className="min-h-screen bg-[#f9f7f4]">
      {/* Admin header */}
      <header className="bg-[#1c1917] text-white px-5 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-serif text-lg sm:text-xl font-bold">Made by Me</h1>
            <p className="text-[#78716c] text-xs mt-0.5">Dashboard</p>
          </div>
          <div className="flex items-center gap-3 sm:gap-5 flex-none">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:block text-[#a8a29e] hover:text-white text-xs tracking-wide transition-colors"
            >
              Website ↗
            </Link>
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="text-[#a8a29e] hover:text-white text-xs tracking-wide transition-colors py-2"
              >
                Uitloggen
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-8 sm:mb-10">
          <div className="bg-white border border-[#e7e2db] rounded-sm p-3 sm:p-5 text-center">
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1c1917]">{totalWorks}</p>
            <p className="text-xs text-[#78716c] mt-1 tracking-wide uppercase">Werken</p>
          </div>
          <div className="bg-white border border-[#e7e2db] rounded-sm p-3 sm:p-5 text-center">
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#c4622d]">{forSale}</p>
            <p className="text-xs text-[#78716c] mt-1 tracking-wide uppercase">Te koop</p>
          </div>
          <div className="bg-white border border-[#e7e2db] rounded-sm p-3 sm:p-5 text-center">
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1c1917]">{sold}</p>
            <p className="text-xs text-[#78716c] mt-1 tracking-wide uppercase">Verkocht</p>
          </div>
        </div>

        {/* Add new artwork button */}
        <div className="flex items-center justify-between mb-5 sm:mb-6">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#1c1917]">
            Mijn werken
          </h2>
          <Link
            href="/admin/upload"
            className="flex items-center gap-2 bg-[#c4622d] text-white px-4 sm:px-5 py-2.5 text-sm tracking-wide rounded-sm hover:bg-[#a8522a] active:bg-[#a8522a] transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Nieuw werk toevoegen
          </Link>
        </div>

        {/* Artwork list */}
        <AdminArtworkList initialArtworks={artworks ?? []} />
      </div>
    </div>
  );
}
