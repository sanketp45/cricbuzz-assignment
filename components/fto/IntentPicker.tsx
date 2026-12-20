import { focusRing } from "@/components/raju/styles";
import type { Intent } from "@/lib/faceTheOver";

/** Four shots. Once one is picked the row locks until the next ball. */
export function IntentPicker({ intents, picked, onPick }: { intents: Intent[]; picked: string | null; onPick: (id: string) => void }) {
  return (
    <>
      <h2 id="shot-title" className="mb-2 text-body-semibold text-heading">Choose your shot</h2>
      <div role="group" aria-labelledby="shot-title" className="grid grid-cols-4 gap-2">
        {intents.map((intent) => {
          const active = intent.id === picked;
          return (
            <button
              key={intent.id}
              type="button"
              aria-pressed={active}
              disabled={picked !== null}
              onClick={() => onPick(intent.id)}
              className={`min-h-14 rounded-xl border-2 text-body-semibold ${focusRing} ${active ? "border-(--color-bg-brand-strong) bg-brand-strong text-inverse" : picked ? "border-default bg-muted text-muted" : "border-strong bg-page text-primary active:bg-muted"}`}
            >
              {intent.name}
            </button>
          );
        })}
      </div>
    </>
  );
}
