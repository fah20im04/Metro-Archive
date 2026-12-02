import Footer from "./Footer";
import Features from "./Features";
import Hero from "./Hero";
import TopFaculties from "./home/TopFaculties";
import TopContributors from "./home/TopContributors";
import { Suspense } from "react";
import { TopContributorsSkeleton, TopFacultiesSkeleton } from "./Skeletons";

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <Hero />

      <Features />
      <Suspense fallback={<TopFacultiesSkeleton />}>
        <TopFaculties />
      </Suspense>

      <Suspense fallback={<TopContributorsSkeleton />}>
        <TopContributors />
      </Suspense>

      <Footer />
    </main>
  );
}
