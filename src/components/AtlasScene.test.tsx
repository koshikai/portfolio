import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountAtlasScene } from "@/lib/atlas-scene";
import { AtlasScene } from "./AtlasScene";

vi.mock("@/lib/atlas-scene", () => ({ mountAtlasScene: vi.fn() }));

const methods = {
  dispose: vi.fn(), setTheme: vi.fn(), setChapter: vi.fn(), setActive: vi.fn(),
  setPlaying: vi.fn(), rotate: vi.fn(), reset: vi.fn(),
};

describe("AtlasScene", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(mountAtlasScene).mockReturnValue(methods);
    vi.stubGlobal("IntersectionObserver", undefined);
    vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({
      matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("keeps the illustrated fallback when reduced motion is requested", async () => {
    vi.mocked(matchMedia).mockReturnValue({
      matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);
    render(<AtlasScene fallback={<p>Static atlas</p>} chapter={null} />);
    await act(async () => {});
    expect(screen.getByText("Static atlas")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(mountAtlasScene).not.toHaveBeenCalled();
  });

  it("supports pause, keyboard rotation, reset and WebGL-loss fallback", async () => {
    const { container } = render(<AtlasScene fallback={<p>Static atlas</p>} chapter="operate" />);
    fireEvent.click(await screen.findByRole("button", { name: "3D 分解図の動きを停止" }));
    expect(methods.setPlaying).toHaveBeenLastCalledWith(false);
    expect(methods.setChapter).toHaveBeenLastCalledWith("operate");
    const canvas = container.querySelector("canvas")!;
    fireEvent.keyDown(canvas, { key: "ArrowRight" });
    expect(methods.rotate).toHaveBeenCalledWith(30, 0);
    fireEvent.doubleClick(canvas);
    expect(methods.reset).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "3D 分解図の動きを再生" }));
    expect(methods.setPlaying).toHaveBeenLastCalledWith(true);
    fireEvent(canvas, new Event("webglcontextlost", { cancelable: true }));
    await waitFor(() => expect(screen.queryByRole("button")).toBeNull());
    expect(methods.dispose).toHaveBeenCalledOnce();
    expect(screen.getByText("Static atlas")).toBeInTheDocument();
  });
});
