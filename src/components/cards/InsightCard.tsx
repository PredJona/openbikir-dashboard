import type { ReactNode } from "react";
import { Lightbulb } from "lucide-react";

interface InsightCardProps {
  title: string;
  children: ReactNode;
}

export function InsightCard({ title, children }: InsightCardProps) {
  return (
    <section className="app-card p-5">
      <div className="flex items-center gap-2">
        <div className="accent-icon-box h-8 w-8 rounded-xl">
          <Lightbulb className="h-4 w-4" />
        </div>
        <h2 className="text-base font-bold text-slate-950 dark:text-white">{title}</h2>
      </div>
      <div className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{children}</div>
    </section>
  );
}
