import { ReasonItem } from "@features/attendance/edit/ui/mobile/staffCommentInputUtils";
import Chip from "@mui/material/Chip";

type ReasonButtonsProps = {
  reasons: ReasonItem[];
  disabled: boolean;
  onSelectReason: (reason: string) => void;
};

export function StaffCommentReasonButtons({
  reasons,
  disabled,
  onSelectReason,
}: ReasonButtonsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {reasons.map((reason, index) => (
        <Chip
          key={`${reason.reason}-${index}`}
          data-testid={`staff-comment-reason-chip-${index}`}
          label={reason.reason}
          size="small"
          variant="outlined"
          color="success"
          disabled={disabled}
          onClick={() => onSelectReason(reason.reason)}
          sx={{
            borderRadius: "9999px",
            fontWeight: 500,
          }}
        />
      ))}
    </div>
  );
}
