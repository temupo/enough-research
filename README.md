# enough-research

**Stops Claude from over-researching.** It counts how many things Claude looks up for each request and tells it when it has enough.

- **At the limit**, Claude is asked: can you answer now?
- **At double the limit**, one lookup is held, so Claude has to answer or tell you what is still missing. After that it can go on, so real work never gets stuck.

Your words change the limit for that request. "Quickly" lowers it. "Do a deep dive", "be thorough" or "keep looking" raises it.

| Level | Web lookups | File lookups in a row |
|---|---|---|
| quick | 3 | 8 |
| normal | 6 | 20 |
| deep | 30 | 80 |

File lookups start over each time Claude edits something, so a big job is not cut short.

## Install

You need [Node.js](https://nodejs.org) 18 or newer.

```
/plugin marketplace add temupo/enough-research
/plugin install enough-research@enough-research
```

Change the usual level with `/enough-research:enough-research quick` (or `normal`, `deep`, `off`).

Less research can mean a missed detail. Claude is told to say what it did not check, and to still look up things that change, such as prices and news. Lookups done through terminal commands are not counted.

Everything runs on your computer. Test it with `npm test`. MIT license.
