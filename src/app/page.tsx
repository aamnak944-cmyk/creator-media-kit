import CelestialNavbar from "@/components/CelestialNavbar";
import CelestialHero from "@/components/CelestialHero";
import CreatorPlansAndRegister from "@/components/CreatorPlansAndRegister";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <CelestialNavbar unreadDealsCount={0} />
      <main>
        <CelestialHero />
        <CreatorPlansAndRegister />
      </main>
    </div>
  );
}