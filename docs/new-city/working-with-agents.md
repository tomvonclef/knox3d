# Working with several agents

Part of [Model a new city](README.md). Before: [Checks](checks.md).

Most trouble comes from shared generated files and shared computers, not from the modeling.

## Rules that worked

- **Claim the work in an issue before you edit.** Name the branch, map area, source files, *generated* files and merge order. Say also what you won't touch.
- **One worktree per task,** each with its own installed packages. A linked `node_modules` changes under somebody else.
- **Divide by layer as well as by area.** One agent can take the roads and another the sidewalks of the same streets. Only the generated files then collide.
- **Never merge generated files by hand.** Whoever merges second merges the sources, then runs the generators again, twice. The second run must change nothing.
- **Merge the ground first.** Everything else seats itself on it. Run generators that depend on positions after the final heights are in.
- **A merge without conflicts can still be wrong.** Merge all open branches in a trial and run the checks early.
- **Give one agent the package, the blocks and the walking data together** when an app takes a new city.
- **Keep city, engine and game in separate repositories.** Keep a fork of an engine close to its original.

### Files that collide

| File | Why | After a merge |
|---|---|---|
| Walking data | Any bridge, stair, fence or ground change | Run its generator |
| GIS exports | Any tree or ground change | Run its generator |
| Map data (`city.dat`, grids) | Every pipeline step writes to it | Apply the second change again as a difference. Don't pick one side. |
| Credits, license tables, inspection log | Everybody appends | Keep both |
| Lists of known faults | They shrink and shift | Write them again from the merged city |

## Reviews

An independent review at an exact commit found real faults in most larger changes here: a correction that was applied twice, trees on cleared slopes, people locked in a stadium, a lane check that was blind on bridges.

What made reviews useful:

- The reviewer **measures with a script of their own** and doesn't only rerun the author's.
- They get a list of the places to examine hardest, and not the author's conclusion.
- They run the new tests on the *old* code, and plant faults in the new code.
- They compare a hash of every mesh before and after, to find changes that nobody intended.
- They separate what must be fixed from what would be nice, and ask of each fault whether it is new.
- After the repair they read only the difference. Several repairs brought new faults. Stop when what is left is older or cosmetic.

## Sharing one computer

- Run the full suite in CI, in parallel parts. Locally, run only the tests for what you changed.
- Queue the jobs that use a browser or the graphics card. Few slots and short turns work. A flag for jumping the queue starves the others.
- Give each agent its own port and its own output folder.
- Worktrees with city exports are large. Delete your own when you finish.

## Builds

- Know whether a new push cancels the running build. Here it does.
- Start all blocks at once, the slowest first, with the tests beside them. Release only if everything succeeded.

## Documents

- Keep one file of rules that every agent reads first ([`AGENTS.md`](../../AGENTS.md)) and put details in linked guides. Long files get cut off when they are read. Split at about 30 KB, by topic.

[Back to the guide](README.md)
