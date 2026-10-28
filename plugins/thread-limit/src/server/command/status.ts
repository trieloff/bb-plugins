import { cliCommand } from "@get-bb/plugin-sdk";
import { formatLoadLimits } from "../../shared/load.ts";
import { PINNED_EXEMPTION_LINE, formatHostLine } from "../lib/cli-format.ts";
import type { Limiter } from "../lib/limiter.ts";

export function status(limiter: Limiter) {
  return cliCommand({
    summary: "Show effective thread limits",
    options: { json: { type: "boolean", description: "Emit machine-readable JSON" } },
    async run({ options }) {
      const view = await limiter.view();
      return {
        exitCode: 0,
        stdout: options.json
          ? JSON.stringify(view)
          : [
              `Overall: ${view.globalLimit === null ? "unlimited" : view.globalLimit}`,
              "Automatic host limit: one thread per available processor",
              formatLoadLimits(view.loadLimits),
              PINNED_EXEMPTION_LINE,
              ...view.hosts.map(formatHostLine),
            ].join("\n"),
      };
    },
  });
}
