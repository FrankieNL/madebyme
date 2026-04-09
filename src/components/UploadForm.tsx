"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

const CATEGORIES = [
  "Schilderij",
  "Tekening",
  "Aquarel",
  "Mixed media",
  "Digitaal",
  "Fotografie",
  "Sculptuur",
  "Anders",
];

const MEDIUMS = [
  "Acrylverf",
  "Olieverf",
  "Aquarelverf",
  "Gouache",
  "Potlood",
  "Inkt",
  "Pastelkrijt",
  "Houtskool",
  "Mixed media",
  "Anders",
];

export default function UploadForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [priceOnRequest, setPriceOnRequest] = useState(false);
  const [forSale, setForSale] = useState(true);
  const [category, setCategory] = useState("");
  const [medium, setMedium] = useState("");
  const [widthCm, setWidthCm] = useState("");
  const [heightCm, setHeightCm] = useState("");

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(selectedFile: File | null) {
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith("image/")) {
      setError("Alleen afbeeldingen zijn toegestaan (jpg, png, webp)");
      return;
    }
    if (selectedFile.size > 20 * 1024 * 1024) {
      setError("Afbeelding mag maximaal 20 MB zijn");
      return;
    }
    setError(null);
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(selectedFile);
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    handleFileChange(dropped);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Kies eerst een foto");
      return;
    }
    if (!title.trim()) {
      setError("Geef het werk een titel");
      return;
    }

    setUploading(true);
    setProgress(10);
    setError(null);

    try {
      const supabase = createClient();

      // Upload image to Supabase Storage
      const ext = file.name.split(".").pop() ?? "jpg";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      setProgress(30);

      const { data: storageData, error: storageError } =
        await supabase.storage
          .from("artwork-images")
          .upload(fileName, file, { contentType: file.type, upsert: false });

      if (storageError) throw new Error(storageError.message);

      setProgress(70);

      const {
        data: { publicUrl },
      } = supabase.storage
        .from("artwork-images")
        .getPublicUrl(storageData.path);

      // Save artwork metadata
      const { error: dbError } = await supabase.from("artworks").insert({
        title: title.trim(),
        description: description.trim() || null,
        price:
          forSale && !priceOnRequest && price ? parseFloat(price) : null,
        image_url: publicUrl,
        for_sale: forSale,
        sold: false,
        category: category || null,
        medium: medium || null,
        width_cm: widthCm ? parseFloat(widthCm) : null,
        height_cm: heightCm ? parseFloat(heightCm) : null,
      });

      if (dbError) throw new Error(dbError.message);

      setProgress(100);

      setTimeout(() => {
        router.push("/admin");
        router.refresh();
      }, 500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Er is iets fout gegaan");
      setUploading(false);
      setProgress(0);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Photo upload */}
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#1c1917] mb-6">
          Foto van het werk
        </h2>

        {!preview ? (
          <div
            className={`border-2 border-dashed rounded-sm transition-colors ${
              dragOver
                ? "border-[#c4622d] bg-[#f0e8df]"
                : "border-[#e7e2db] bg-white"
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
              <svg
                className="w-12 h-12 text-[#a8a29e] mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M6.75 9.75A2.25 2.25 0 119 7.5a2.25 2.25 0 01-2.25 2.25zM2.25 6A2.25 2.25 0 014.5 3.75h15A2.25 2.25 0 0121.75 6v12A2.25 2.25 0 0119.5 20.25h-15A2.25 2.25 0 012.25 18V6z"
                />
              </svg>
              <p className="text-[#78716c] mb-1 font-medium">
                Sleep een foto hierheen
              </p>
              <p className="text-[#a8a29e] text-sm mb-6">
                JPG, PNG of WEBP tot 20 MB
              </p>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Camera button (mobile) */}
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex items-center gap-2 bg-[#c4622d] text-white px-5 py-3 rounded-sm text-sm tracking-wide hover:bg-[#a8522a] transition-colors"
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
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  Foto maken
                </button>

                {/* File picker button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 border border-[#e7e2db] text-[#1c1917] px-5 py-3 rounded-sm text-sm tracking-wide hover:border-[#1c1917] transition-colors"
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
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                  Afbeelding kiezen
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative">
            <div className="relative rounded-sm overflow-hidden bg-[#e8e0d8]">
              <Image
                src={preview}
                alt="Preview"
                width={800}
                height={600}
                className="w-full h-auto max-h-[500px] object-contain"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setPreview(null);
                setFile(null);
              }}
              className="absolute top-3 right-3 bg-[#1c1917]/80 text-white rounded-full p-2 hover:bg-[#1c1917] transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <p className="text-center text-[#78716c] text-xs mt-2">{file?.name}</p>
          </div>
        )}

        {/* Hidden inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
        />
      </div>

      {/* Details */}
      <div className="bg-white border border-[#e7e2db] rounded-sm p-6 space-y-5">
        <h2 className="font-serif text-xl font-bold text-[#1c1917] mb-4">
          Details
        </h2>

        {/* Title */}
        <div>
          <label className="block text-xs text-[#78716c] tracking-widest uppercase mb-2">
            Titel <span className="text-[#c4622d]">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Geef dit werk een naam"
            className="w-full border border-[#e7e2db] rounded-sm px-4 py-3 text-[#1c1917] placeholder-[#a8a29e] focus:outline-none focus:border-[#c4622d] transition-colors text-sm"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs text-[#78716c] tracking-widest uppercase mb-2">
            Omschrijving
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Vertel iets over dit werk, de inspiratie, het materiaal..."
            className="w-full border border-[#e7e2db] rounded-sm px-4 py-3 text-[#1c1917] placeholder-[#a8a29e] focus:outline-none focus:border-[#c4622d] transition-colors text-sm resize-none"
          />
        </div>

        {/* Category + Medium */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#78716c] tracking-widest uppercase mb-2">
              Categorie
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-[#e7e2db] rounded-sm px-4 py-3 text-[#1c1917] focus:outline-none focus:border-[#c4622d] transition-colors text-sm bg-white"
            >
              <option value="">Kies een categorie</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c.toLowerCase()}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-[#78716c] tracking-widest uppercase mb-2">
              Techniek / Materiaal
            </label>
            <select
              value={medium}
              onChange={(e) => setMedium(e.target.value)}
              className="w-full border border-[#e7e2db] rounded-sm px-4 py-3 text-[#1c1917] focus:outline-none focus:border-[#c4622d] transition-colors text-sm bg-white"
            >
              <option value="">Kies een techniek</option>
              {MEDIUMS.map((m) => (
                <option key={m} value={m.toLowerCase()}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dimensions */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#78716c] tracking-widest uppercase mb-2">
              Breedte (cm)
            </label>
            <input
              type="number"
              value={widthCm}
              onChange={(e) => setWidthCm(e.target.value)}
              placeholder="bv. 40"
              min="0"
              step="0.5"
              className="w-full border border-[#e7e2db] rounded-sm px-4 py-3 text-[#1c1917] placeholder-[#a8a29e] focus:outline-none focus:border-[#c4622d] transition-colors text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#78716c] tracking-widest uppercase mb-2">
              Hoogte (cm)
            </label>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              placeholder="bv. 60"
              min="0"
              step="0.5"
              className="w-full border border-[#e7e2db] rounded-sm px-4 py-3 text-[#1c1917] placeholder-[#a8a29e] focus:outline-none focus:border-[#c4622d] transition-colors text-sm"
            />
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div className="bg-white border border-[#e7e2db] rounded-sm p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-[#1c1917] mb-4">
          Verkoop
        </h2>

        {/* For sale toggle */}
        <label className="flex items-center gap-3 cursor-pointer">
          <div
            className={`w-11 h-6 rounded-full transition-colors relative ${
              forSale ? "bg-[#c4622d]" : "bg-[#e7e2db]"
            }`}
            onClick={() => setForSale(!forSale)}
          >
            <div
              className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                forSale ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </div>
          <span className="text-sm text-[#1c1917] font-medium">
            Dit werk staat te koop
          </span>
        </label>

        {forSale && (
          <>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={priceOnRequest}
                onChange={(e) => setPriceOnRequest(e.target.checked)}
                className="w-4 h-4 accent-[#c4622d]"
              />
              <span className="text-sm text-[#78716c]">Prijs op aanvraag</span>
            </label>

            {!priceOnRequest && (
              <div>
                <label className="block text-xs text-[#78716c] tracking-widest uppercase mb-2">
                  Prijs (€)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#78716c]">
                    €
                  </span>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0"
                    min="0"
                    step="5"
                    className="w-full border border-[#e7e2db] rounded-sm pl-8 pr-4 py-3 text-[#1c1917] placeholder-[#a8a29e] focus:outline-none focus:border-[#c4622d] transition-colors text-sm"
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-sm text-sm">
          {error}
        </div>
      )}

      {/* Progress bar */}
      {uploading && (
        <div className="space-y-2">
          <div className="h-1.5 bg-[#e7e2db] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#c4622d] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-[#78716c] text-center">
            {progress < 30
              ? "Afbeelding voorbereiden..."
              : progress < 70
                ? "Foto uploaden..."
                : progress < 100
                  ? "Gegevens opslaan..."
                  : "Klaar!"}
          </p>
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={uploading || !file || !title.trim()}
        className="w-full bg-[#1c1917] text-white py-4 text-sm tracking-widest uppercase hover:bg-[#c4622d] transition-colors rounded-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {uploading ? "Bezig met uploaden..." : "Werk toevoegen aan gallerij"}
      </button>
    </form>
  );
}
