export function createProductCombinationKey(productId: string, colorKey: string, artworkTemplateId: string): string {
  return [productId.trim(), colorKey.trim(), artworkTemplateId.trim()].map((value) => encodeURIComponent(value)).join("__");
}
