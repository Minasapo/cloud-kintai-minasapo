import {
  MESSAGE_CATEGORY_DEFINITIONS,
  type MessageDefinitionInput,
} from "./shared/config/messages";

type MessageKind = "error" | "success";

export type MessageCategory = keyof typeof MESSAGE_CATEGORY_DEFINITIONS;

type MessageCategoryMap = typeof MESSAGE_CATEGORY_DEFINITIONS;

export type MessageCode = {
  [Category in keyof MessageCategoryMap]: keyof MessageCategoryMap[Category]["definitions"];
}[keyof MessageCategoryMap] &
  string;

export type ErrorCode = Extract<MessageCode, `E${string}`>;
export type SuccessCode = Extract<MessageCode, `S${string}`>;

export type MessageDefinition = {
  code: MessageCode;
  message: string;
  category: MessageCategory;
  categoryLabel: string;
  kind: MessageKind;
  note: string | null;
};

export type MessageCategoryEntry = {
  key: MessageCategory;
  label: string;
  definitions: MessageDefinition[];
};

const isErrorCode = (code: MessageCode): code is ErrorCode =>
  code.startsWith("E");

const buildMessageDefinitions = () => {
  const definitions = {} as Record<MessageCode, MessageDefinition>;

  for (const category of Object.keys(
    MESSAGE_CATEGORY_DEFINITIONS,
  ) as MessageCategory[]) {
    const categoryDefinition = MESSAGE_CATEGORY_DEFINITIONS[category];
    const categoryDefinitions =
      categoryDefinition.definitions as Partial<
        Record<MessageCode, MessageDefinitionInput>
      >;

    for (const code of Object.keys(
      categoryDefinition.definitions,
    ) as MessageCode[]) {
      const definition = categoryDefinitions[code];

      if (!definition) {
        continue;
      }

      definitions[code] = {
        code,
        message: definition.message,
        category,
        categoryLabel: categoryDefinition.label,
        kind: isErrorCode(code) ? "error" : "success",
        note: definition.note ?? null,
      };
    }
  }

  return Object.freeze(definitions);
};

export const MESSAGE_DEFINITIONS = buildMessageDefinitions();

export const MESSAGE_CATEGORY_ENTRIES = Object.freeze(
  (Object.keys(MESSAGE_CATEGORY_DEFINITIONS) as MessageCategory[]).map((key) => {
    const category = MESSAGE_CATEGORY_DEFINITIONS[key];

    return {
      key,
      label: category.label,
      definitions: (Object.keys(category.definitions) as MessageCode[]).map(
        (code) => MESSAGE_DEFINITIONS[code],
      ),
    } satisfies MessageCategoryEntry;
  }),
);

export const MESSAGE_TEXTS = Object.freeze(
  Object.fromEntries(
    (Object.values(MESSAGE_DEFINITIONS) as MessageDefinition[]).map(
      ({ code, message }) => [code, message],
    ),
  ) as Record<MessageCode, string>,
);

export const getMessageDefinition = (code: MessageCode) =>
  MESSAGE_DEFINITIONS[code];

export const {
  E00001,
  E00002,
  E01001,
  E01002,
  E01003,
  E01004,
  E01005,
  E01006,
  S01001,
  S01002,
  S01003,
  S01004,
  S01005,
  S01006,
  E02001,
  E02002,
  E02003,
  E02004,
  E02005,
  S02002,
  S02003,
  S02005,
  E03002,
  E03003,
  E03004,
  E04001,
  E04006,
  E04007,
  S04001,
  S04006,
  S04007,
  E05001,
  E05002,
  E05003,
  E05005,
  E05006,
  E05007,
  E05008,
  E05009,
  S05001,
  S05003,
  S05005,
  E06001,
  E09003,
  E09004,
  S09003,
  S09004,
  E10001,
  E10002,
  E10004,
  S10002,
  S10004,
  E11001,
  S11001,
  E12001,
  S12001,
  E13001,
  E13002,
  E13003,
  S13002,
  S13003,
  E14001,
  E14002,
  S14001,
  S14002,
  E15001,
  S15001,
  E16001,
  E16002,
  S16001,
} = MESSAGE_TEXTS;
