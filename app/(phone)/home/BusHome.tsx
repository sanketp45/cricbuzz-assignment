"use client";

import Link from "next/link";
import { CueList } from "@/components/raju/CueList";
import { Icon } from "@/components/raju/Icons";
import { SideToggle } from "@/components/raju/SideToggle";
import { SectionHeader } from "@/components/raju/Small";
import { primaryButton, secondaryButton } from "@/components/raju/styles";
import { Toast } from "@/components/raju/Toast";
import { useShareCues } from "@/components/raju/useShareCues";
import { useProto } from "@/lib/proto-store";
import { getCues, handInWarning, homeStates } from "@/lib/raju-data";

export function BusHome() {
  const { side, end } = useProto();
  const { share, message, setMessage } = useShareCues();
  return (
    <div className="space-y-5 px-4 py-4">
      <div className="flex gap-3 rounded-2xl bg-inverse p-4 text-inverse">
        <Icon name="alert" className="mt-0.5 size-6" />
        <p className="text-body-semibold">{handInWarning}</p>
      </div>
      <section>
        <SectionHeader title="Your 5 cues" aside={homeStates.bus.moment} />
        <SideToggle />
        <div className="mt-1"><CueList large cues={getCues(side, end)} /></div>
      </section>
      <div className="space-y-2">
        <Link href="/match-day-card" className={primaryButton}>Open match day card</Link>
        <div className="grid grid-cols-2 gap-2">
          <Link href="/match-day-card?quiz=1" className={secondaryButton}>Quiz me</Link>
          <button type="button" onClick={() => window.print()} className={secondaryButton}>Print</button>
        </div>
        <button type="button" onClick={share} className={secondaryButton}>Share with coach</button>
      </div>
      {message && <Toast message={message} onDone={() => setMessage(null)} />}
    </div>
  );
}
