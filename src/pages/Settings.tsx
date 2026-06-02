import { AppearanceSettings } from "../components/settings/AppearanceSettings";
import { ThemeSettings } from "../components/settings/ThemeSettings";

export function SettingsPage() {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <ThemeSettings />
      <AppearanceSettings />
    </div>
  );
}
