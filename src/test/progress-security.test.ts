import { beforeEach, describe, expect, it, vi } from "vitest";
const sessionMock = vi.hoisted(() => ({ data: {} as { teacher?: boolean; studentId?: string } }));
vi.mock("@tanstack/react-start/server", () => ({
  useSession: vi.fn(async () => sessionMock),
  setResponseHeader: vi.fn(),
}));
import { passwordMatches, requireStudent, requireTeacher } from "@/lib/progress.server";
describe("progress access boundaries", () => {
  beforeEach(() => { sessionMock.data = {}; vi.stubEnv("SESSION_SECRET", "test-session-encryption-secret-for-tests-only"); });
  it("rejects teacher access without a verified teacher session", async () => {
    await expect(requireTeacher()).rejects.toThrow();
    sessionMock.data = { studentId: "student-one" };
    await expect(requireTeacher()).rejects.toThrow();
  });
  it("permits teacher access only when the server session is unlocked", async () => {
    sessionMock.data = { teacher: true };
    await expect(requireTeacher()).resolves.toBeUndefined();
  });
  it("requires the selected student from the server session", async () => {
    await expect(requireStudent()).rejects.toThrow();
    sessionMock.data = { studentId: "student-one" };
    await expect(requireStudent()).resolves.toBe("student-one");
  });
  it("rejects incorrect passwords including different-length inputs", () => {
    expect(passwordMatches("example-password", "example-password")).toBe(true);
    expect(passwordMatches("example-password", "other-password")).toBe(false);
    expect(passwordMatches("", "example-password")).toBe(false);
  });
});