import { isolatedParameters } from "../../../.storybook/layout";
import { shows } from "../../../.storybook/ready";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { RegisteredSurface } from "../../../.storybook/host";
import { settings } from "../../../.storybook/surfaces";
const source = () => import("../src/app/app");
const now = Date.now();
const view = {
  globalLimit: null,
  hostOverrides: [{ hostId: "host-a", limit: 32 }],
  loadLimits: { cpuBusyPercent: 85, memoryFreePercent: 10 },
  hosts: [
    {
      id: "host-a",
      name: "Studio",
      status: "connected",
      availableParallelism: 24,
      automaticLimit: 24,
      effectiveLimit: 32,
      override: 32,
      load: { cpuBusyPercent: 41, memoryFreePercent: 38, loadAverage: 9.2, sampledAt: now },
      overloadedBy: null,
    },
    {
      id: "host-b",
      name: "Laptop",
      status: "connected",
      availableParallelism: 8,
      automaticLimit: 8,
      effectiveLimit: 8,
      override: null,
      load: { cpuBusyPercent: 93, memoryFreePercent: 22, loadAverage: 11.4, sampledAt: now },
      overloadedBy: "CPU 93% busy",
    },
    {
      id: "host-c",
      name: "Cloud VM",
      status: "disconnected",
      availableParallelism: null,
      automaticLimit: 1,
      effectiveLimit: 1,
      override: null,
      load: null,
      overloadedBy: null,
    },
  ],
};
const meta = {
  play: shows("Host limits"),
  title: "Screens/Thread limit/Settings",
  component: RegisteredSurface,
  args: { source, select: settings },
  parameters: {
    ...isolatedParameters,
    host: {
      pluginId: "thread-limit",
      rpc: { getConfiguration: () => view, setConfiguration: () => view },
    },
  },
} satisfies Meta<typeof RegisteredSurface>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Settings: Story = {};
