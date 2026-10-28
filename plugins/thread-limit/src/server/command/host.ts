import { cliCommand } from "@get-bb/plugin-sdk";
import { MAX_LIMIT_VALUE } from "../../shared/limits.ts";
import { formatHostLine, parseLimitArgument, unknownHost } from "../lib/cli-format.ts";
import { setHostOverride, type Limiter } from "../lib/limiter.ts";

export function host(limiter: Limiter) {
  return cliCommand({
    summary: "Show or set one host limit",
    positionals: [
      {
        name: "host-id",
        description: "Enrolled host id, as `bb machine list` prints it",
        required: true,
      },
      {
        name: "limit",
        description: `auto, or a whole number from 0 to ${MAX_LIMIT_VALUE} (0 holds every new turn on that host); omit it to print the host's limit`,
      },
    ],
    options: { json: { type: "boolean", description: "Emit machine-readable JSON" } },
    async run({ positionals, options }) {
      const hostId = positionals["host-id"];
      const view = await limiter.view();
      if (!view.hosts.some((candidate) => candidate.id === hostId)) throw unknownHost(hostId);
      const requested = positionals.limit;
      if (requested !== undefined) {
        await limiter.save(
          setHostOverride(limiter.configuration(), hostId, parseLimitArgument(requested, "auto")),
        );
      }
      const updated = (await limiter.view()).hosts.find((candidate) => candidate.id === hostId);
      if (updated === undefined) throw unknownHost(hostId);
      return {
        exitCode: 0,
        stdout: options.json ? JSON.stringify(updated) : formatHostLine(updated),
      };
    },
  });
}
