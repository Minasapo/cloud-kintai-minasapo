import { graphqlClient } from "@shared/api/amplify/graphqlClient";
import { sendMail } from "@shared/api/graphql/documents/queries";

import * as MESSAGE_CODE from "@/errors";

export abstract class MailSender {
  protected async send(to: string[], subject: string, body: string) {
    const params = {
      query: sendMail,
      authMode: "userPool" as const,
      variables: {
        data: {
          to,
          subject,
          body,
        },
      },
    };

    try {
      await graphqlClient.graphql(params);
    } catch {
      throw new Error(MESSAGE_CODE.E00001);
    }
  }

  protected abstract getWorkDate(): string;
  protected abstract getStaffName(): string;
}
