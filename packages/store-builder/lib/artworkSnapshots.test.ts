// @vitest-environment jsdom
import { getDocumentSize } from "convex/values";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ART_TEMPLATE_LIST } from "../assets/art-templates";
import { buildArtworkSnapshots } from "./artworkSnapshots";
import { sanitizeArtworkSvg } from "./sanitizeArtworkSvg";

const CONVEX_DOCUMENT_LIMIT = 1024 * 1024;
const LOGO_URL = "https://example.convex.cloud/api/storage/logo";
const templateIds = ART_TEMPLATE_LIST.map((template) => template.id);

function createDraft(overrides: Partial<Parameters<typeof buildArtworkSnapshots>[1]> = {}) {
  return {
    logoFile: new File([new Uint8Array(3 * 1024 * 1024)], "logo.png", { type: "image/png" }),
    logoStorageId: "logo",
    artworkText: { organizationName: "Central High", mascotName: "Otters", yearEstablished: "1987" },
    artworkTemplates: {},
    ...overrides,
  };
}

beforeEach(() => {
  // jsdom has no canvas; text measurement already falls back when there is no context.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

describe("built-in art templates", () => {
  it.each(ART_TEMPLATE_LIST)("$id stays small enough to publish", ({ svg }) => {
    expect(svg.length).toBeLessThan(400_000);
  });

  it("keeps the T15 texture mask after sanitizing", () => {
    const svg = ART_TEMPLATE_LIST.find((template) => template.id === "T15_DN35")!.svg;
    expect(sanitizeArtworkSvg(svg)).toContain("data:image/webp;base64,");
  });
});

describe("artwork snapshots", () => {
  it("links to the saved logo and fits every template in one document", () => {
    const artworkSnapshots = buildArtworkSnapshots(templateIds, createDraft(), { logoStorageId: "logo", logoUrl: LOGO_URL });

    expect(artworkSnapshots.map((snapshot) => snapshot.artworkTemplateId)).toEqual(templateIds);
    for (const { svg } of artworkSnapshots) {
      expect(svg).toContain(`href="${LOGO_URL}"`);
      expect(svg).not.toContain("data:image/png");
    }
    expect(getDocumentSize({ artworkSnapshots: artworkSnapshots.map((snapshot) => ({ ...snapshot })) })).toBeLessThan(
      CONVEX_DOCUMENT_LIMIT,
    );
  });

  it("keeps customized text and saved adjustments", () => {
    const draft = createDraft({
      artworkTemplates: {
        T15_DN35: { selectedArtTemplateId: "T15_DN35", isSelected: true, artworkAdjustments: { Line1: { x: 12, y: -34 } } },
      },
    });
    const savedLogo = { logoStorageId: "logo", logoUrl: LOGO_URL };
    const [adjusted] = buildArtworkSnapshots(["T15_DN35"], draft, savedLogo);
    const [unadjusted] = buildArtworkSnapshots(["T15_DN35"], createDraft(), savedLogo);

    expect(adjusted.svg).toContain("Otters");
    expect(adjusted.svg).toContain("CENTRAL HIGH");
    expect(adjusted.svg).not.toBe(unadjusted.svg);
    expect(adjusted.svg).toContain("translate(12 -34)");
    expect(unadjusted.svg).not.toContain("translate(12 -34)");
  });

  it("builds without a logo and skips uploaded artwork and unused templates", () => {
    const draft = createDraft({ logoFile: null, logoStorageId: null });
    const snapshots = buildArtworkSnapshots(["T15_DN35", "T15_DN35", "uploaded:art-1"], draft, { logoUrl: null });

    expect(snapshots.map((snapshot) => snapshot.artworkTemplateId)).toEqual(["T15_DN35"]);
  });

  it("keeps the saved logo when its removal was never saved", () => {
    const draft = createDraft({ logoFile: null, logoStorageId: null });
    const [snapshot] = buildArtworkSnapshots(["T15_DN35"], draft, { logoStorageId: "old", logoUrl: LOGO_URL });

    expect(snapshot.svg).toContain(`href="${LOGO_URL}"`);
  });

  it("stops when the saved logo cannot be loaded", () => {
    expect(() => buildArtworkSnapshots(templateIds, createDraft(), { logoStorageId: "logo", logoUrl: null })).toThrow(
      "could not be loaded",
    );
  });

  it.each([
    ["replaced", createDraft({ logoStorageId: null }), { logoStorageId: "old", logoUrl: LOGO_URL }],
    ["added", createDraft({ logoStorageId: null }), { logoUrl: null }],
  ])("stops when the logo was %s but not saved", (_, draft, savedLogo) => {
    expect(() => buildArtworkSnapshots(templateIds, draft, savedLogo)).toThrow("isn't saved yet");
  });
});
