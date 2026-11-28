import { buildWorkStatusChartDatasets } from "../workStatusChart";

describe("buildWorkStatusChartDatasets", () => {
  it("残業時間を正方向の値として返すこと", () => {
    const [overtimeDataset] = buildWorkStatusChartDatasets({
      regularHours: [8],
      paidHolidayHours: [0],
      overtimeHours: [1.5],
    }).slice(1, 2);

    expect(overtimeDataset.data).toEqual([1.5]);
  });
});
