import { withBaseVersionFields } from "./withBaseVersionFields";

describe("withBaseVersionFields", () => {
  const resolveFields = jest.fn(async () => ({}));
  const resolve = withBaseVersionFields<{ version?: string; logo?: string }>({
    resolveFields,
    versionId: "HeaderV3",
    baseVersionId: "HeaderV2"
  });

  beforeEach(() => resolveFields.mockClear());

  it("shows the V2 settings for V3", async () => {
    await resolve({
      props: { version: "HeaderV3", logo: "a" },
      lastFields: {}
    });

    expect(resolveFields).toHaveBeenCalledWith({
      props: { version: "HeaderV2", logo: "a" },
      lastFields: {}
    });
  });

  it("does not touch other versions", async () => {
    await resolve({ props: { version: "HeaderV1" }, lastFields: {} });

    expect(resolveFields).toHaveBeenCalledWith({
      props: { version: "HeaderV1" },
      lastFields: {}
    });
  });
});
