import { ART_TEMPLATE_LIST } from "../assets/art-templates";
import type { CreateStoreDraft } from "../context/CreateStoreContext.types";
import type { LoadedStoreDraft, StoreBuilderArtworkSnapshotInput } from "../types/backend";
import { createProductArtworkSvg } from "./productArtwork";

type SnapshotDraft = Pick<CreateStoreDraft, "logoFile" | "logoStorageId" | "artworkText" | "artworkTemplates">;
type SavedLogo = Pick<LoadedStoreDraft, "logoStorageId" | "logoUrl">;

/**
 * Snapshots are stored inside the store document, which Convex caps at 1 MiB, so they
 * must link to the saved logo instead of embedding the uploaded file.
 */
export function buildArtworkSnapshots(
  artworkTemplateIds: string[],
  storeDraft: SnapshotDraft,
  savedLogo: SavedLogo,
): StoreBuilderArtworkSnapshotInput[] {
  const savedLogoId = savedLogo.logoStorageId ?? null;
  const hasUnsavedLogo = storeDraft.logoFile !== null && (savedLogoId === null || storeDraft.logoStorageId !== savedLogoId);

  if (hasUnsavedLogo) {
    throw new Error("Your logo change isn't saved yet. Go back to the Organization step and select Next to save it.");
  }

  if (savedLogoId && !savedLogo.logoUrl) {
    throw new Error("Your logo could not be loaded. Upload it again in the Organization step before publishing.");
  }

  // Uploaded artwork has no template; the storefront renders it from its own storage URL.
  const usedTemplates = ART_TEMPLATE_LIST.filter((template) => artworkTemplateIds.includes(template.id));

  return usedTemplates.flatMap((template) => {
    const svg = createProductArtworkSvg({
      artworkTemplateId: template.id,
      artworkText: storeDraft.artworkText,
      artworkTemplates: storeDraft.artworkTemplates,
      // Publish exactly what the builder previews, including an intentionally blank name.
      organizationName: "",
      mascotSource: savedLogo.logoUrl,
    });

    return svg ? [{ artworkTemplateId: template.id, svg }] : [];
  });
}
