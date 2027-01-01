import { HeroSection } from "@/components/home/hero-section"
import { CategoryStrip } from "@/components/home/category-strip"
import { StatsBand } from "@/components/home/stats-band"
import { LifeSavingProjects } from "@/components/home/life-saving-projects"
import { WhyChooseUs } from "@/components/home/why-choose-us"

import { loadHomeLists } from "@/lib/home-data"

export const revalidate = 60

export default async function HomePage() {
  const [categories, projects] = await loadHomeLists()
  return (
    <>
      <HeroSection initial={categories} />
      <CategoryStrip initial={categories} />
      <StatsBand />
      <LifeSavingProjects initial={projects} />
      <WhyChooseUs />
    </>
  )
}
