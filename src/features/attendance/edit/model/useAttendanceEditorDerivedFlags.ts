import useAppConfig from "@entities/app-config/model/useAppConfig";

export const useAttendanceEditorDerivedFlags = () => {
  const {
    derived,
    loading: appConfigLoading,
    config: appConfig,
  } = useAppConfig();

  const {
    lunchRestStartTime,
    lunchRestEndTime,
    hourlyPaidHolidayEnabled,
    specialHolidayEnabled,
    startTime: configStartTime,
    endTime: configEndTime,
    absentEnabled,
  } = derived;

  const getLunchRestStartTime = () => lunchRestStartTime;
  const getLunchRestEndTime = () => lunchRestEndTime;
  const getHourlyPaidHolidayEnabled = (): boolean =>
    hourlyPaidHolidayEnabled ?? false;
  const getSpecialHolidayEnabled = (): boolean =>
    specialHolidayEnabled ?? false;
  const getStartTime = () => configStartTime;
  const getEndTime = () => configEndTime;
  const getAbsentEnabled = (): boolean => absentEnabled ?? false;

  return {
    appConfigLoading,
    appConfig,
    getLunchRestStartTime,
    getLunchRestEndTime,
    getHourlyPaidHolidayEnabled,
    getSpecialHolidayEnabled,
    getStartTime,
    getEndTime,
    getAbsentEnabled,
    derived,
  };
};
