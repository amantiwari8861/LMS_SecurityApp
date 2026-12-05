import LearningHours from "./widgets/LearningHours";
import TrendingJobs from "./widgets/TrendingJobs";
import Badges from "./widgets/Badges";
import Playlist from "./widgets/Playlist";
import TrendingCourses from "./widgets/TrendingCourses";

export default function DashboardWidgets() {
  return (
    <aside className="min-w-0 space-y-4">
      <LearningHours />
      <TrendingJobs />
      <Badges />
      <Playlist />
      <TrendingCourses />
    </aside>
  );
}