import { getOrCreateSessionUsername } from "./session";

describe("session username", () => {
  it("persists username in sessionStorage", () => {
    sessionStorage.clear();
    const a = getOrCreateSessionUsername();
    const b = getOrCreateSessionUsername();
    expect(a).toEqual(b);
    expect(a).toMatch(/^u_[a-z0-9]+$/);
  });
});


