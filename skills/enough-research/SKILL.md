---
name: enough-research
description: Changes how much Claude looks things up before answering - quick, normal, deep or off. Use when the user says "you're researching too much", "stop over-researching", "do less searching", "you can research more", or asks to turn enough-research on or off.
argument-hint: "[quick | normal | deep | off]"
---

The user typed: $ARGUMENTS

Pick what they want: `quick`, `normal`, `deep` or `off`. Then run `node "${CLAUDE_SKILL_DIR}/../../scripts/hook.mjs" set <choice>`. If they did not say, run it with `show` and name the choices in one sentence.

It counts from their next message and stays for later chats. Tell them in one sentence what changed. For one request only, they do not need this: saying "quickly" or "do a deep dive" in the message is enough.
