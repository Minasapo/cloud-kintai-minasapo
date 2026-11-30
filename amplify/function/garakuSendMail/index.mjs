/* Amplify Params - DO NOT EDIT
	ENV
	REGION
	STAFF_TABLE_NAME
	MAIL_ADDITIONAL_ALLOWED_RECIPIENTS
Amplify Params - DO NOT EDIT */
import {
  DynamoDBClient,
  ScanCommand,
} from "@aws-sdk/client-dynamodb";
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import { createMailHandler } from "./mailHandler.mjs";

const dynamoDbClient = new DynamoDBClient({
  region: process.env.REGION,
});
const sesClient = new SESClient({
  region: process.env.REGION,
});

async function getRegisteredStaffs() {
  const tableName = process.env.STAFF_TABLE_NAME;
  if (!tableName) {
    throw new Error("Staff recipient verification is not configured");
  }

  const staffRecords = [];
  let exclusiveStartKey;

  do {
    const response = await dynamoDbClient.send(new ScanCommand({
      TableName: tableName,
      ConsistentRead: true,
      ProjectionExpression: "#id, #cognitoUserId, #mailAddress",
      ExpressionAttributeNames: {
        "#id": "id",
        "#cognitoUserId": "cognitoUserId",
        "#mailAddress": "mailAddress",
      },
      ExclusiveStartKey: exclusiveStartKey,
    }));
    staffRecords.push(
      ...(response.Items ?? [])
        .map((item) => ({
          cognitoUserId: item.cognitoUserId?.S,
          mailAddress: item.mailAddress?.S,
        }))
        .filter(
          (staff) =>
            typeof staff.cognitoUserId === "string" &&
            typeof staff.mailAddress === "string",
        ),
    );
    exclusiveStartKey = response.LastEvaluatedKey;
  } while (exclusiveStartKey);

  return staffRecords;
}

export const handler = createMailHandler({
  getRegisteredStaffs,
  additionalAllowedRecipients:
    process.env.MAIL_ADDITIONAL_ALLOWED_RECIPIENTS ?? "",
  sendEmail: async ({ to, subject, body }) => {
    if (!process.env.EMAIL_FROM) {
      throw new Error("EMAIL_FROM is not configured for this deployment");
    }
    const output = await sesClient.send(new SendEmailCommand({
      Source: process.env.EMAIL_FROM,
      Destination: { ToAddresses: to },
      Message: {
        Subject: { Data: subject },
        Body: { Text: { Data: body } },
      },
    }));
    return output.MessageId;
  },
});
