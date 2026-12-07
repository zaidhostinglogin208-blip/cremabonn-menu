import Header from "@/components/Header";
import Hero from "@/components/Hero";
import MenuNotice from "@/components/MenuNotice";
import MenuBrowser from "@/components/MenuBrowser";
import Outlets from "@/components/Outlets";
import Footer from "@/components/Footer";
import { categories, products } from "@/data/menu";
import { site } from "@/data/site";

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Bakery",
  name: "CREMABONN",
  description: site.description,
  image: "https://cremabonn.in/wp-content/uploads/2025/10/dbg1.jpg",
  telephone: "+919903977778",
  email: site.email,
  priceRange: "₹₹",
  servesCuisine: ["Bakery", "Café", "Desserts"],
  sameAs: [site.socials.instagram, site.socials.facebook],
  address: {
    "@type": "PostalAddress",
    streetAddress:
      "Tetultala Bus Stop, 168, Barrackpore Trunk Road, Kamarhati, Agarpara",
    addressLocality: "Kolkata",
    addressRegion: "West Bengal",
    postalCode: "700058",
    addressCountry: "IN",
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="min-h-dvh bg-cream">
        <Header />
        <main>
          <Hero />
          <MenuNotice />
          <MenuBrowser products={products} categories={categories} />
          <Outlets />
        </main>
        <Footer />
      </div>
    </>
  );
}
