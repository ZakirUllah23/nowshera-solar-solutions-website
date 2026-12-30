# Nowshera Solar Solution

Official web platform for **Nowshera Solar Solution** — a Tier-1 solar hardware wholesale distributor and EPC (Engineering, Procurement, and Construction) provider based on GT Road, Nowshera, Khyber Pakhtunkhwa, Pakistan.

## Features

- **Public Storefront & Catalog**
  - **Home (`/`)**: Hardware overview, wholesale pallet rates, interactive Solar Load Calculator, and completed project highlights.
  - **Products (`/products`)**: Categorized solar panels, hybrid/on-grid inverters, and lithium batteries with dynamic WhatsApp inquiry links per SKU.
  - **Packages (`/packages`)**: Turnkey residential and commercial solar system packages with capacity, generation estimates, and direct booking links.
  - **Promotional Offers (`/offers`)**: Time-limited hardware bundles and seasonal deals.
  - **About (`/about`) & Contact (`/contact`)**: Company background, local diagnostic repair workshop details, Google Maps showroom location, and inquiry form.
- **Admin Portal (`/admin`)**
  - Role-based authentication via Supabase (`/login`).
  - Full CRUD management for **Products**, **Categories**, **Brands**, **Packages**, **Offers**, **Price History**, and **Customer Inquiries** (with one-click WhatsApp reply templates).
- **SEO & Performance**
  - Built with Next.js App Router, Turbopack, and Tailwind CSS.
  - Dynamic `robots.txt` (`/robots.txt`) and `sitemap.xml` (`/sitemap.xml`).

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Backend & Auth**: Supabase (PostgreSQL, Auth, Storage)
- **Icons**: Lucide React
- **Hosting**: Netlify (via GitHub) + Cloudflare DNS

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Create a `.env.local` file in the project root with your Supabase credentials and site URL:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   NEXT_PUBLIC_SITE_URL=https://yourdomain.com
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Build for production**:
   ```bash
   npm run build
   ```

## Contact

- **Showroom**: 2X4C+46 Nowshera, GT Road, Khyber Pakhtunkhwa, Pakistan
- **Phone / WhatsApp**: +92 (319) 509-2003
- **Email**: nowsherasolarsolution@gmail.com
