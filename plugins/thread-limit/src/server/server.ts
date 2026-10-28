import { defineCli, type BbPluginApi } from "@get-bb/plugin-sdk";
import { threadLimitRpcContract } from "../shared/rpc-contract.ts";
import { global } from "./command/global.ts";
import { host } from "./command/host.ts";
import { load } from "./command/load.ts";
import { status } from "./command/status.ts";
import { registerCapacityDetector } from "./lib/capacity-detector.ts";
import { decideDispatch } from "./lib/dispatch.ts";
import { createLimiter } from "./lib/limiter.ts";
import { registerLoadSampler } from "./lib/load-sampler.ts";
import { registerPinWatcher } from "./lib/pin-watcher.ts";

/** A thread that stops running frees its slot; the line is asked again. */
const CAPACITY_FREED_EVENTS = [
  "thread.idle",
  "thread.failed",
  "thread.archived",
  "thread.deleted",
] as const;

export default async function plugin(bb: BbPluginApi): Promise<void> {
  const limiter = createLimiter(bb);
  bb.rpc.register(threadLimitRpcContract, {
    getConfiguration: () => limiter.view(),
    async setConfiguration(next) {
      await limiter.save(next);
      return limiter.view();
    },
  });
  bb.cli.register(
    defineCli({
      name: "thread-limit",
      summary: "Show or change how many threads run at once",
      commands: {
        status: status(limiter),
        global: global(limiter),
        host: host(limiter),
        load: load(limiter),
      },
    }),
  );

  await limiter.load();
  registerCapacityDetector(bb, limiter);
  registerLoadSampler(bb, limiter);
  registerPinWatcher(bb);
  for (const event of CAPACITY_FREED_EVENTS) {
    bb.events.on(event, async () => {
      await bb.experimental_hooks.recheck("message.dispatch");
    });
  }
  bb.experimental_hooks.on("message.dispatch", (context) =>
    decideDispatch(context, {
      configuration: limiter.configuration(),
      capacities: limiter.capacities,
      listRunning: () => bb.sdk.threads.listRunning(),
      overloadedBy: (hostId) => limiter.loadFor(hostId)?.overloadedBy ?? null,
    }),
  );
}
