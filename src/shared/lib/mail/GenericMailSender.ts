import { Attendance } from "@shared/api/graphql/types";
import dayjs from "dayjs";

import * as MESSAGE_CODE from "@/errors";

import { MailSender } from "./MailSender";

const ATTENDANCE_DISPLAY_DATE_FORMAT = "YYYY/MM/DD";
const ATTENDANCE_QUERY_PARAM_FORMAT = "YYYYMMDD";

type MailStaff = {
  familyName?: string | null;
  givenName?: string | null;
  mailAddress: string;
};

export class GenericMailSender extends MailSender {
  staff: MailStaff;
  attendance: Attendance;
  basePath: string;

  constructor(staff: MailStaff, attendance: Attendance) {
    super();
    this.staff = staff;
    this.attendance = attendance;
    this.basePath = import.meta.env.VITE_BASE_PATH;
    if (!this.basePath) {
      throw new Error(MESSAGE_CODE.E00002);
    }
  }

  protected getWorkDate() {
    const { workDate } = this.attendance;
    return dayjs(workDate).format(ATTENDANCE_DISPLAY_DATE_FORMAT);
  }

  protected getStaffName() {
    const { familyName, givenName } = this.staff;
    if (!familyName && !givenName) {
      return "";
    }

    if (familyName && givenName) {
      return `${familyName} ${givenName} さん`;
    }

    return `${familyName || givenName} さん`;
  }

  rejectChangeRequest(comment: string | null | undefined) {
    const { mailAddress } = this.staff;
    const { workDate } = this.attendance;

    const subject = `[却下]勤怠情報の変更リクエストが却下されました - ${this.getWorkDate()}`;
    const body = [
      `お疲れ様でした。${this.getStaffName()}`,
      "",
      "勤怠情報の変更リクエストが却下されました。",
      "",
      `${this.basePath}/attendance/${dayjs(workDate).format(
        ATTENDANCE_QUERY_PARAM_FORMAT,
      )}/edit`,
      "",
      "【コメント】",
      comment || "コメントはありません。",
      "",
      "疑問点などがあれば、スタッフ管理者にお問い合わせください。",
    ].join("\n");

    return this.send([mailAddress], subject, body);
  }

  approveChangeRequest(comment: string | null | undefined) {
    const { mailAddress } = this.staff;
    const { workDate } = this.attendance;

    const subject = `[承認]勤怠情報の変更リクエストが承認されました - ${dayjs(
      workDate,
    ).format(ATTENDANCE_DISPLAY_DATE_FORMAT)}`;
    const body = [
      `お疲れ様です。${this.getStaffName()}`,
      "",
      "勤怠情報の変更リクエストが承認されました。",
      "",
      `${this.basePath}/attendance/${dayjs(workDate).format(
        ATTENDANCE_QUERY_PARAM_FORMAT,
      )}/edit`,
      "",
      "【コメント】",
      comment || "コメントはありません。",
      "",
      "疑問点などがあれば、スタッフ管理者にお問い合わせください。",
    ].join("\n");

    return this.send([mailAddress], subject, body);
  }
}
