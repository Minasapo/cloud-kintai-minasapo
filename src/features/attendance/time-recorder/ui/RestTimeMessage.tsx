import { AppConfigContext } from "@entities/app-config/model/AppConfigContext";
import { DEFAULT_CONFIG } from "@entities/app-config/model/useAppConfig";
import { formatTimeHm } from "@shared/lib/time";
import RestTimeMessageView from "@shared/ui/time-recorder/RestTimeMessage";
import { useContext } from "react";

export interface RestTimeMessageContainerProps {
  displayMode?: "compact" | "detailed";
}

export function RestTimeMessage({
  displayMode = "detailed",
}: RestTimeMessageContainerProps) {
  const { getLunchRestStartTime, getLunchRestEndTime } =
    useContext(AppConfigContext);

  const lunchStart = getLunchRestStartTime();
  const lunchEnd = getLunchRestEndTime();
  const lunchRestStartTime = lunchStart.isValid()
    ? formatTimeHm(lunchStart)
    : (DEFAULT_CONFIG.lunchRestStartTime ?? "12:00");
  const lunchRestEndTime = lunchEnd.isValid()
    ? formatTimeHm(lunchEnd)
    : (DEFAULT_CONFIG.lunchRestEndTime ?? "13:00");

  return (
    <RestTimeMessageView
      lunchRestStartTime={lunchRestStartTime}
      lunchRestEndTime={lunchRestEndTime}
      displayMode={displayMode}
    />
  );
}
