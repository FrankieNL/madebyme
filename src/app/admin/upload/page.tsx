import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import UploadForm from "@/components/UploadForm";
import Link from "next/link";

export default async function UploadPage() {
  const loggedIn = await getSession();
  if (!loggedIn) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-[#f9f7f4]">
      <header className="bg-[#1c1917] text-white px-5 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-serif text-lg sm:text-xl font-bold">Made by Me</h1>
            <p className="text-[#78716c] text-xs mt-0.5">Nieuw werk toevoegen</p>
          </div>
          <Link
            href="/admin"
            className="flex-none text-[#a8a29e] hover:text-white text-xs tracking-wide transition-colors py-2"
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <UploadForm />
      </div>
    </div>
  );
}
