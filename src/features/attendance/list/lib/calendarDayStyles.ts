type SimpleDayStyleState = {
  isSelected: boolean;
  isCurrentMonth: boolean;
  isSaturday: boolean;
  holidayLike: boolean;
  hasPunch: boolean;
};

const BASE_SIMPLE_DAY_CLASS =
  "mx-auto flex h-10 w-full items-center justify-center rounded-sm border text-sm transition-colors";

export const getSimpleDayClassName = ({
  isSelected,
  isCurrentMonth,
  isSaturday,
  holidayLike,
  hasPunch,
}: SimpleDayStyleState) => {
  if (isSelected) {
    return `${BASE_SIMPLE_DAY_CLASS} border-emerald-600 bg-emerald-600 font-semibold text-white`;
  }

  if (!isCurrentMonth) {
    return `${BASE_SIMPLE_DAY_CLASS} border-transparent text-slate-300`;
  }

  if (isSaturday) {
    return `${BASE_SIMPLE_DAY_CLASS} ${
      hasPunch
        ? "border-transparent bg-sky-300 text-sky-950 hover:bg-sky-400"
        : "border-transparent bg-sky-200 text-sky-900 hover:bg-sky-300"
    }`;
  }

  if (holidayLike) {
    return `${BASE_SIMPLE_DAY_CLASS} ${
      hasPunch
        ? "border-transparent bg-rose-300 text-rose-950 hover:bg-rose-400"
        : "border-transparent bg-rose-200 text-rose-900 hover:bg-rose-300"
    }`;
  }

  if (hasPunch) {
    return `${BASE_SIMPLE_DAY_CLASS} border-transparent bg-emerald-200 text-emerald-950 hover:bg-emerald-300`;
  }

  return `${BASE_SIMPLE_DAY_CLASS} border-transparent text-slate-800 hover:bg-slate-100`;
};
