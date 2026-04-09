# Made by Me – Kunst Gallerij Website

Een moderne, artistieke website voor het verkopen en tonen van originele kunstwerken.

## Functies

- **Publieke gallerij** – Bezoekers kunnen alle kunstwerken bekijken
- **Detailpagina per werk** – Afmetingen, techniek, prijs en beschrijving
- **Admin dashboard** – Beveiligd beheergedeelte voor de kunstenaar
- **Foto uploaden** – Direct vanuit de telefoon foto maken en online zetten
- **Verkoop beheer** – Werken als "verkocht" markeren of verwijderen

## Eerste keer instellen

### 1. Admin account aanmaken

Ga naar `/admin/login` en voer je e-mailadres in. Je ontvangt een eenmalige code per e-mail. Na de eerste login is je account aangemaakt.

### 2. Lokaal draaien

```bash
npm install
npm run dev
```

De website is bereikbaar op `http://localhost:3000`

### 3. Bouwen voor productie

```bash
npm run build
npm run start
```

## Gebruik voor de kunstenaar

### Nieuw werk toevoegen

1. Ga naar `jouwwebsite.nl/admin/login`
2. Voer je e-mailadres in → ontvang inlogcode per mail
3. Klik op **"Nieuw werk toevoegen"**
4. Maak een foto of kies er een uit de galerij
5. Vul titel, beschrijving en prijs in
6. Klik op **"Werk toevoegen"** → direct online!

### Werk als verkocht markeren

In het dashboard: klik op **"Verkocht"** naast het werk.

## Tech stack

- **Next.js 16** – React framework
- **Supabase** – Database + opslag + authenticatie
- **Tailwind CSS** – Styling
- **Playfair Display** – Artistiek serif lettertype

## Omgeving

Maak een `.env.local` bestand aan:

```
NEXT_PUBLIC_SUPABASE_URL=jouw-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=jouw-anon-key
```
