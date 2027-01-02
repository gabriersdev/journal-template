export type ResourceLink = {
  label: string;
  href: string;
};

/**
 * External links displayed in the Sidebar "Resources" section.
 * Leave empty to automatically hide the section.
 * Example:
 * { label: "Documentation", href: "https://nextjs.org/docs" }
 */
export const resourcesContent: ResourceLink[] = [];
