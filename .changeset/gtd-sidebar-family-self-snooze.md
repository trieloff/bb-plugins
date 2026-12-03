---
"@smsunarto/bb-plugin-gtd-sidebar": patch
---

A thread that snoozes itself no longer overwrites a subthread's own agent snooze. Before, the parent's snooze replaced the subthread's wake time, so the subthread's agent never got its turn when its own snooze ended.
