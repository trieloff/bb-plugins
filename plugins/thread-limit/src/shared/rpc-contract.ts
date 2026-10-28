import { defineRpcContract } from "@get-bb/plugin-sdk";
import { z } from "zod";
import { configurationSchema, configurationViewSchema } from "./configuration.ts";

/** The settings page's RPC, shared by the backend and the app bundle. */
export const threadLimitRpcContract = defineRpcContract({
  getConfiguration: {
    experimental_description: "Every host with its processors, load, and limits.",
    input: z.object({}),
    output: configurationViewSchema,
  },
  setConfiguration: {
    experimental_description:
      "Replace the overall limit, the host overrides, and the load limits; returns the new view.",
    input: configurationSchema,
    output: configurationViewSchema,
  },
});
