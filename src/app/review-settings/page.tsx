import ReviewSettings from "@/components/review-settings/ReviewSettings";
import MobileSummary from "@/components/v2/MobileSummary";

export default function ReviewSettingsPage() {
  return (
    <>
      <div className="md:hidden">
        <MobileSummary />
      </div>
      <div className="hidden md:block">
        <ReviewSettings />
      </div>
    </>
  );
}
