import { useRpc } from "@get-bb/plugin-sdk/app";
import type { threadLimitRpcContract } from "../shared/rpc-contract.ts";

export function useThreadLimitRpc() {
  return useRpc<typeof threadLimitRpcContract>();
}
