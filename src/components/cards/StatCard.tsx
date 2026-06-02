import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { usePreferences } from "../../hooks/usePreferences";

interface StatCardProps {
  title: string;
  value: string;
  detail: string;
  icon: LucideIcon;
}

export function StatCard({ title, value, detail, icon: Icon }: StatCardProps) {
  const { preferences } = usePreferences();
  const MotionDiv = preferences.animations ? motion.div : "div";

  return (
    <MotionDiv
      whileHover={preferences.animations ? { y: -3 } : undefined}
      className="app-card p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="muted-label">{title}</p>
          <p className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">{value}</p>
        </div>
        <div className="accent-icon-box h-10 w-10 rounded-2xl">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-3 text-sm leading-5 text-slate-500 dark:text-slate-400">{detail}</p>
    </MotionDiv>
  );
}
