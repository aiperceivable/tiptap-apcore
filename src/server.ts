/**
 * tiptap-apcore/server — Server-only entry point.
 *
 * Import from "tiptap-apcore/server" for Node.js runtime functions
 * that should not be bundled in browser builds.
 */

export { serve, asyncServe, resolveRegistry, resolveExecutor } from "apcore-kit/mcp";
export type {
  ServeOptions,
  AsyncServeOptions,
  AsyncServeApp,
  RegistryOrExecutor,
  OpenAIToolDef,
} from "apcore-kit/mcp";
// The OpenAI converter is an independently gated subpath in apcore-kit 0.3.
export { toOpenaiTools } from "apcore-kit/mcp/openai";
export type { ToOpenaiToolsOptions } from "apcore-kit/mcp/openai";
