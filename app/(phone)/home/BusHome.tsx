"use client";

import Link from "next/link";
import { CuesCard } from "@/components/raju/CuesCard";
import { Icon } from "@/components/raju/Icons";
import { primaryButton, secondaryButton } from "@/components/raju/styles";
import { Toast } from "@/components/raju/Toast";
import { useShareCues } from "@/components/raju/useShareCues";
import { handInWarning, homeStates } from "@/lib/raju-data";

export function BusHome() {
  const { share, message, setMessage } = useShareCues();
  return (
    <>
      <div className="flex gap-3 rounded-xl bg-inverse p-4 text-inverse">
        <Icon name="alert" className="mt-0.5 size-6" />
        <p className="text-body-semibold">{handInWarning}</p>
      </div>
      <CuesCard large note={homeStates.bus.moment} />
      <div className="space-y-2">
        <Link href="/match-day-card" className={primaryButton}>Open match day card</Link>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={share} className={secondaryButton}>Share with coach</button>
          <button type="button" onClick={() => window.print()} className={secondaryButton}>Print</button>
        </div>
      </div>
      {message && <Toast message={message} onDone={() => setMessage(null)} />}
    </>
  );
}
