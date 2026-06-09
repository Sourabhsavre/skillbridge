type VariantConfig = Record<string, Record<string, string>>;

/**
 * Utility to combine base classes and variant configurations for dynamic styling.
 * 
 * @param base Base tailwind classes
 * @param variants Mapping of key-value variant styles
 * @param selected Chosen variants for the component
 * @returns Combined class names string
 */
export function stitch(
  base: string,
  variants: VariantConfig,
  selected: Record<string, string>
): string {
  const variantClasses = Object.entries(selected)
    .map(([key, val]) => variants[key]?.[val] ?? "")
    .join(" ");
  return `${base} ${variantClasses}`.trim();
}
