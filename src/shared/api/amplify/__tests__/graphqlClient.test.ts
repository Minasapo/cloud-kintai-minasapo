import { graphqlClient } from "../graphqlClient";

jest.unmock("../graphqlClient");

jest.mock("aws-amplify/api", () => ({
  generateClient: jest.fn(),
}));

const { generateClient } = jest.requireMock("aws-amplify/api") as {
  generateClient: jest.Mock;
};

describe("graphqlClient", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("最初の graphql 呼び出し時に client を遅延生成し、後続呼び出しで再利用すること", () => {
    const graphql = jest.fn();
    generateClient.mockReturnValue({ graphql });

    expect(generateClient).not.toHaveBeenCalled();

    graphqlClient.graphql({ query: "query GetStaff { getStaff { id } }" });
    graphqlClient.graphql({ query: "query GetStaffNames { listStaff { id } }" });

    expect(generateClient).toHaveBeenCalledTimes(1);
    expect(graphql).toHaveBeenNthCalledWith(1, {
      query: "query GetStaff { getStaff { id } }",
    });
    expect(graphql).toHaveBeenNthCalledWith(2, {
      query: "query GetStaffNames { listStaff { id } }",
    });
  });
});