import HeroCarousel from "@/components/dashboard/HeroCarousel";
import ActivityOverview from "@/components/dashboard/ActivityOverview";
import ContinueLearning from "@/components/dashboard/ContinueLearning";
import InFocus from "@/components/dashboard/InFocus";
import LatestBlogs from "@/components/dashboard/LatestBlogs";
import DashboardWidgets from "@/components/dashboard/DashboardWidgets";

export default function DashboardHomePage() {
  return (
    <div className="space-y-6">
      <HeroCarousel />

      <h1 className="text-xl font-semibold">
        Welcome back! Explore your activities.
      </h1>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        {/* Left Section */}
        <section className="min-w-0 space-y-4">
          <ActivityOverview />

          <ContinueLearning />

          <InFocus />

          <LatestBlogs />
        </section>

        {/* Right Section */}
        <DashboardWidgets />
      </div>
    </div>
  );
}
