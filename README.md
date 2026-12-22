# enough-research

**Nudges Claude to stop researching once it has enough.** Every 2 web lookups, Claude is asked: is that enough to answer? If yes, it answers. If not, it looks up only what is still missing.

It never blocks a lookup, so Claude can keep going when it really needs more.

Your words change how often it asks, for that request. "Quickly" makes it ask more. "Do a deep dive", "be thorough" or "keep looking" makes it ask less.

| Level | Asks after every |
|---|---|
| quick | web lookup, or 5 file lookups |
| normal | 2 web lookups, or 10 file lookups |
| deep | 6 web lookups, or 40 file lookups |

The file count starts over each time Claude edits something.

## Install

You need [Node.js](https://nodejs.org) 18 or newer.

```
/plugin marketplace add temupo/enough-research
/plugin install enough-research@enough-research
```

Change the usual level with `/enough-research:level quick` (or `normal`, `deep`, `off`).

**It is a nudge, not a guarantee.** In a small test Claude did the same number of lookups with and without it, so your results may vary.

Less research can mean a missed detail. Claude is told to say what it did not check, and to still look up things that change, such as prices and news. Lookups done through terminal commands are not counted.

Tested on Windows only so far. Everything runs on your computer. Test it with `npm test`. MIT license.
