import "@testing-library/jest-dom";

// jsdom doesn't always provide WebCrypto; Next/React code may rely on it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const g: any = globalThis as any;
if (!g.crypto) {
  // Node 20+: crypto.webcrypto is available
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const nodeCrypto = require("crypto");
  g.crypto = nodeCrypto.webcrypto;
}

// react-markdown is ESM and Jest (CJS) can choke unless we configure transforms.
// For this take-home, mock it so component tests don't depend on markdown internals.
jest.mock("react-markdown", () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const React = require("react");
  return function ReactMarkdownMock({ children }: { children: React.ReactNode }) {
    return React.createElement("div", null, children);
  };
});

jest.mock("remark-gfm", () => () => {});


