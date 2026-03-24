/**
 * TOOL CONFIGURATION
 *
 * Update these values for each new tool.
 * This is the single source of truth for tool-specific settings.
 */

export const TOOL_CONFIG = {
  /** Display name of the tool (e.g. "JSON Formatter") */
  name: 'Meta Tag Generator',

  /** Short tagline (e.g. "Format and validate JSON instantly") */
  tagline: 'Generate HTML meta tags for SEO, Open Graph & Twitter Cards',

  /** Full URL of the deployed tool */
  url: 'https://free-meta-tags.codama.dev/',

  /** localStorage key prefix to avoid collisions between tools */
  storagePrefix: 'codama-meta-tags',
} as const
