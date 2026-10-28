import { cliCommand } from "@get-bb/plugin-sdk";
import { MAX_LIMIT_VALUE } from "../../shared/limits.ts";
import { parseLimitArgument } from "../lib/cli-format.ts";
import type { Limiter } from "../lib/limiter.ts";

export function global(limiter: Limiter) {
  return cliCommand({
    summary: "Show or set the overall limit",
    positionals: [
      {
        name: "limit",
        description: `unlimited, or a whole number from 0 to ${MAX_LIMIT_VALUE} (0 holds every new turn); omit it to print the current limit`,
      },
    ],
    options: { json: { type: "boolean", description: "Emit machine-readable JSON" } },
    async run({ positionals, options }) {
      const requested = positionals.limit;
      if (requested !== undefined) {
        await limiter.save({
          ...limiter.configuration(),
          globalLimit: parseLimitArgument(requested, "unlimited"),
        });
      }
      const { globalLimit } = limiter.configuration();
      return {
        exitCode: 0,
        stdout: options.json
          ? JSON.stringify({ globalLimit })
          : globalLimit === null
            ? "Unlimited"
            : String(globalLimit),
      };
    },
  });
}
