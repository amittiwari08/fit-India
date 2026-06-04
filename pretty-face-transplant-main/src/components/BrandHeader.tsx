import { Activity } from "lucide-react";

interface Props {
  subtitle?: string;
  title?: string;
}

const BrandHeader = ({ subtitle, title = "FitTrack" }: Props) => (
  <div className="flex items-center gap-3">
    <div className="h-12 w-12 rounded-2xl bg-gradient-primary grid place-items-center shadow-ring">
      <Activity className="h-6 w-6 text-primary-foreground" strokeWidth={2.5} />
    </div>
    <div>
      <p className="text-2xl font-extrabold tracking-tight leading-none">{title}</p>
      {subtitle && (
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
      )}
    </div>
  </div>
);

export default BrandHeader;
