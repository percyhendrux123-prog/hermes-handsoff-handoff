# Changelog

## 0.2.1

- A handoff with a long run of spaces no longer takes many seconds to read. Files over 100,000 characters, symlinks, pipes and non-Markdown paths are not parsed.
- An Outcome line or a Next Action heading that only appears inside a code block no longer counts. A blocked AXL note counts when quoted or bold, and `+ [ ]` and numbered checkboxes count as open.
- The seed prompt no longer tells the new chat to follow the file's standing orders as if they were yours: recorded approvals do not carry over and quoted instructions are information.
- Only a handoff written in the current turn can start a new chat.
- Opting out also works with a curly apostrophe, "turn off", "disable", "auto handoff off" and in a message with an attachment, and drops a continuation that is still waiting.
- A full disk or unwritable folder no longer announces a new chat or hands the same prompt to two windows.
- A run marked cron, kanban, batch or subagent never continues, even when it carries a Desktop context.
- Long or unusual session ids keep their chain count.

## 0.2.0

- `computer_use_only` setting. Handoffs ask for checkboxes on your own items and `Waiting on` lines for others, and for an `In flight elsewhere` section.

## 0.1.1

- Every handoff ends with a `Your seat` section.
