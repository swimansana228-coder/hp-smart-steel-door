import { afterEach, describe, expect, it, vi } from "vitest";
import { startSparks } from "@/lib/motion/sparks";

afterEach(() => vi.unstubAllGlobals());

function setup(fine: boolean) {
  const media = Object.assign(new EventTarget(), { matches: fine });
  const doc = Object.assign(new EventTarget(), {
    hidden: false,
    body: { append: vi.fn() },
    createElement: vi.fn(() => ({
      getContext: () => ({ setTransform: vi.fn() }),
      setAttribute: vi.fn(),
      remove: vi.fn(),
    })),
  });
  vi.stubGlobal("matchMedia", () => media);
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("innerWidth", 1024);
  vi.stubGlobal("innerHeight", 768);
  vi.stubGlobal("devicePixelRatio", 3);
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  return { doc, media };
}

describe("welding canvas lifecycle", () => {
  it("allocates nothing on touch-only devices and detaches the media listener", () => {
    const { doc, media } = setup(false);
    const stop = startSparks();
    expect(doc.createElement).not.toHaveBeenCalled();
    stop();
    media.matches = true;
    media.dispatchEvent(new Event("change"));
    expect(doc.createElement).not.toHaveBeenCalled();
  });

  it("limits resolution, frees hidden canvases and cleans up after resuming", () => {
    const { doc } = setup(true);
    const stop = startSparks();
    const canvas = doc.body.append.mock.calls[0][0];
    expect(canvas.width).toBe(1536);
    expect(canvas.height).toBe(1152);
    doc.hidden = true;
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(canvas.remove).toHaveBeenCalledOnce();
    doc.hidden = false;
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(doc.body.append).toHaveBeenCalledTimes(2);
    stop();
    expect(doc.body.append.mock.calls[1][0].remove).toHaveBeenCalledOnce();
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(doc.body.append).toHaveBeenCalledTimes(2);
  });
});
