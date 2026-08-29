import { Hero } from "@/components/home/Hero";
import { StatsBar } from "@/components/home/StatsBar";
import { LiveGovernmentJobs } from "@/components/home/LiveGovernmentJobs";
import { Categories } from "@/components/home/Categories";
import { FeaturedJobs } from "@/components/home/FeaturedJobs";
import { FeaturedCompanies } from "@/components/home/FeaturedCompanies";
import { HowItWorks } from "@/components/home/HowItWorks";
import { CtaBanner } from "@/components/home/CtaBanner";
import { AnnouncementBanner } from "@/components/home/AnnouncementBanner";

export default function HomePage() {
  return (
    <>
      <AnnouncementBanner />
      <Hero />
      <StatsBar />
      <LiveGovernmentJobs />
      <Categories />
      <FeaturedJobs />
      <FeaturedCompanies />
      <HowItWorks />
      <CtaBanner />
    </>
  );
}
