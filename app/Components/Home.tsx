import { BookOpen, FileText, Star, LibraryBig } from "lucide-react";
import Footer from "./Footer";
import Features from "./Features";
import Hero from "./Hero";
import TopFaculties from "./home/TopFaculties";
import TopContributors from "./home/TopContributors";
import { Suspense } from "react";

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <Hero />

      <Features />
      <Suspense fallback={<div>Loading Faculties...</div>}>
        <TopFaculties />
      </Suspense>

      <Suspense fallback={<div>Loading contributors...</div>}>
        <TopContributors />
      </Suspense>

      <Footer />
    </main>
  );
}
