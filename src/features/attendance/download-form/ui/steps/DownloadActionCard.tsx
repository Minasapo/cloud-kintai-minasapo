import { designTokenVar } from "@shared/designSystem";
import { AppButton } from "@shared/ui/button";

export type DownloadActionCardProps = {
  title: string;
  description: string;
  buttonLabel: string;
  onClick: () => void;
  disabled: boolean;
};

const ACTION_BACKGROUND = designTokenVar(
  "color.feedback.success.base",
  "rgb(30 170 106)",
);
const ACTION_BACKGROUND_HOVER = designTokenVar(
  "color.brand.primary.dark",
  "rgb(11 126 71)",
);

export function DownloadActionCard({
  title,
  description,
  buttonLabel,
  onClick,
  disabled,
}: DownloadActionCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-300/90 bg-slate-100/85 p-4 shadow-sm transition-all duration-300 hover:border-slate-300 hover:shadow-sm">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-100/0 via-transparent to-slate-200/20 opacity-70 transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="relative z-10 flex h-full flex-col gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-800">{title}</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
        </div>
        <AppButton
          variant="solid"
          tone="primary"
          size="md"
          onClick={onClick}
          disabled={disabled}
          className="w-full"
          sx={{
            mt: "auto",
            "--variant-containedBg": ACTION_BACKGROUND,
            "&:hover": {
              "--variant-containedBg": ACTION_BACKGROUND_HOVER,
            },
          }}
        >
          {buttonLabel}
        </AppButton>
      </div>
    </div>
  );
}
