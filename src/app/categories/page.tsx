
import Link from "next/link";
import Image from "next/image";
import { SiteHeader } from "@/components/layout/site-header";
import { Container } from "@/components/ui/container";

const categories = [
  {
    name: "Metals",
    emoji: "🔩",
    description: "Aluminium, copper, iron, steel, and metal offcuts.",
  },
  {
    name: "Plastics",
    emoji: "♻️",
    description: "Used plastic bottles and other recyclable plastics.",
  },
  {
    name: "Paper",
    emoji: "📦",
    description: "Cardboard, paper bundles, and recyclable packaging.",
  },
  {
    name: "Electronics",
    emoji: "🔌",
    description: "Faulty electrical equipment and electronic scrap.",
  },
];

// Presentation artwork only; the four category records/filter values stay unchanged.
const categoryArtwork: Record<string, { image?: string; icon: string; color: string }> = {
  Metals: { image: "/images/category-metals.jpg", color: "#00894c", icon: "m3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5" },
  Plastics: { image: "/images/category-plastics.jpg", color: "#2b9296", icon: "M10 2h4v4l3 4v11H7V10l3-4V2ZM9 13h6M9 16h6" },
  Paper: { image: "/images/category-paper.jpg", color: "#9a7a47", icon: "M4 3h12l4 4v14H4V3Zm12 0v5h4M8 12h8M8 16h8" },
  Electronics: { image: "/images/category-electronics.jpg", color: "#477aaf", icon: "M4 3h16v12H4zM9 15v5M15 15v5M6 21h12M8 7h8M8 11h4" },
};

export default function CategoriesPage() {
  return (
    <>
      <SiteHeader />
      <main className="public-content-page category-directory-page">
        <Container className="content-page-container">
          <header className="content-page-heading">
            <p className="content-eyebrow">Browse by material</p><h1>Browse by category</h1>
            <p>Explore scrap materials by the type of material you need.</p>
            <span className="content-demo-label">Demo categories · existing Marketplace filters</span>
          </header>
          <div className="category-directory-grid">
            {categories.map((category) => {
              const artwork = categoryArtwork[category.name];
              return (
                <article key={category.name} className="category-directory-card">
                  <div className="category-directory-photo">
                    {artwork.image ? (
                      <Image src={artwork.image} alt={`${category.name} materials`} fill sizes="(min-width: 1280px) 42vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                    ) : (
                      <div className="category-paper-art" role="img" aria-label="Paper category illustration">
                        <svg aria-hidden="true" viewBox="0 0 180 120" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m27 78 62-37 64 37-62 34-64-34Zm0-17 62-37 64 37-62 34-64-34Zm0-18L89 7l64 36-62 34-64-34Z" /><path d="m62 24 62 36M53 29l62 36" /></svg>
                      </div>
                    )}
                  </div>
                  <span className="directory-category-icon" style={{ color: artwork.color }} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={artwork.icon} /></svg></span>
                  <div className="category-directory-body">
                    <h2>{category.name}</h2><p>{category.description}</p>
                    <Link href={`/marketplace?category=${encodeURIComponent(category.name)}`} className="detail-action detail-action-secondary">Browse materials <span aria-hidden="true">→</span></Link>
                  </div>
                </article>
              );
            })}
          </div>
          <section className="content-search-callout" aria-labelledby="specific-material-title">
            <span className="content-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></svg></span>
            <div><h2 id="specific-material-title">Looking for something specific?</h2><p>Search by material, vendor, or location in the marketplace.</p></div>
            <Link href="/marketplace" className="detail-action detail-action-primary">Open marketplace <span aria-hidden="true">→</span></Link>
          </section>
        </Container>
      </main>
    </>
  );
}
