import { Icon } from "@/components/raju/Icons";
import { MatchDaySections } from "@/components/raju/MatchDaySections";
import { handIn } from "@/lib/raju-data";

export function BusHome() {
  return (
    <>
      <div className="flex gap-3 rounded-xl bg-notice p-4 text-notice">
        <Icon name="alert" className="mt-0.5 size-6 text-icon-notice" />
        <div>
          <p className="text-body-md-medium">{handIn.title}</p>
          <p className="mt-0.5 text-body">{handIn.detail}</p>
        </div>
      </div>
      <MatchDaySections bus />
    </>
  );
}
