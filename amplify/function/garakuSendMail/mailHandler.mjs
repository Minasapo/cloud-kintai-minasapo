export function createMailHandler({
  getRegisteredStaffs,
  sendEmail,
  additionalAllowedRecipients = "",
}) {
  return async function handler(event) {
    if (typeof event?.identity?.sub !== "string" || !event.identity.sub) {
      throw new Error("An authenticated Staff user is required");
    }

    const { to, subject, body } = event.arguments?.data ?? {};
    if (
      !Array.isArray(to) ||
      to.length === 0 ||
      to.some((address) => typeof address !== "string" || !address.trim())
    ) {
      throw new Error("At least one recipient is required");
    }
    if (typeof subject !== "string" || !subject.trim()) {
      throw new Error("A subject is required");
    }
    if (typeof body !== "string" || !body.trim()) {
      throw new Error("A message body is required");
    }

    const requestedAddresses = [
      ...new Set(to.map((address) => address.trim().toLowerCase())),
    ];
    const registeredStaffs = await getRegisteredStaffs();
    if (
      !registeredStaffs.some(
        (staff) => staff.cognitoUserId === event.identity.sub,
      )
    ) {
      throw new Error("The sender must be a registered Staff user");
    }

    const registeredEmailByNormalizedAddress = new Map(
      registeredStaffs
        .map((staff) => staff.mailAddress)
        .filter((address) => typeof address === "string" && address.trim())
        .map((address) => [address.trim().toLowerCase(), address.trim()]),
    );
    const allowedEmailByNormalizedAddress = new Map(
      additionalAllowedRecipients
        .split(/[,\r\n]/)
        .map((address) => address.trim())
        .filter(Boolean)
        .map((address) => [address.toLowerCase(), address]),
    );

    if (
      requestedAddresses.some(
        (address) =>
          !registeredEmailByNormalizedAddress.has(address) &&
          !allowedEmailByNormalizedAddress.has(address),
      )
    ) {
      throw new Error(
        "Recipients must be registered Staff or explicitly allowed email addresses",
      );
    }

    const recipients = requestedAddresses.map((address) =>
      registeredEmailByNormalizedAddress.get(address) ??
      allowedEmailByNormalizedAddress.get(address),
    );
    const messageId = await sendEmail({ to: recipients, subject, body });

    return {
      statusCode: 200,
      body: messageId,
    };
  };
}
