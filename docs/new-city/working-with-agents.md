# Working with several agents

Part of [Model a new city](README.md). Before: [Checks](checks.md).

Several coding agents can build a city at once. Most trouble comes from shared generated files and shared computers, not from the modeling. The same habits help people.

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
- Don't time anything while others work.
- Worktrees with city exports are large. Delete your own when you finish. Before you delete "old" output, check that nobody uses it.

## Builds

- Put unchanged blocks back from the last release, by fingerprint.
- Any change to terrain, map data or shaders rebuilds every block. Gather such changes, merge them together and then wait for one build.
- Know whether a new push cancels the running build. Here it does.
- Start all blocks at once, the slowest first, with the tests beside them. Release only if everything succeeded.
- Cut useless work before you spread it over more machines.

## Documents

- Keep one file of rules that every agent reads first ([`AGENTS.md`](../../AGENTS.md)) and put details in linked guides. Long files get cut off when they are read. Split at about 30 KB, by topic.
- Write why a strange number is there, beside the number.
- Keep sources, measurements and estimates in one file per area, and failed searches too.
- Update the documents in the same commit. An outdated limit or count misleads the next agent more than none.

## Prompts to reuse

Fill in the parts in capitals. Each one ends with what to report, because unstated limits cost the next agent most.

### Drive or walk

> Move along STREETS at eye height (1.4 m in the right lane, or 1.6 m on both sidewalks), in both directions. Take a picture every DISTANCE and put the pictures on contact sheets with their positions. Look at every one. List each fault with position, cause and source. Repair causes, not places. For each cause, add a check that covers the whole map, and show that it fails without your repair. Go along the repaired stretches again. Report what you repaired, what you only found, and what you didn't look at.

### Model a landmark

> Model NAME at POSITION from public survey data, public-domain aerials and openly licensed photographs. Search by current name, old names, streets and neighbors, and note date, author, license and link of each picture. Solve the cameras with a fixed lens and keep a whole feature back to test them. Keep one plan that the mesh, top heights, walking, fences and map outline read. Mark each dimension as measured, read from a photograph or estimated. Compare in 16 tiles at full size, then from above, the side, behind and at night. Test that nothing floats, no faces are level, and a random walk can't fall in or get stuck. Don't add anything conspicuous that no source shows.

### Change the ground

> Repair CAUSE. Limit how far any street edge, bridge end, sill or foot of a building may move, and test those limits. Rebuild from the same inputs before and after, and apply only the difference. Then run the checks for holes, steep streets, lanes, piers, rails and trees, and regenerate the walking data and GIS files. Report the largest height change, where it is, and everything nearby that moved.

### Review

> Review COMMIT against its base. Work from the code and your own measurements. Look hardest at PLACES. Run the new tests on the old code and plant at least three faults in the new code. Compare every mesh before and after. Report each fault with a position and a way to reproduce it, say whether it is new, and separate what must be fixed from the rest. Say what you couldn't test.

### Audit

> Draw N places with seed SEED, chosen before you look. For each, compare the model with the survey, the newest aerial and the map, from pictures first. Call it good, faulty or doubtful. Group the faults by cause. Then list places where the same cause applies but that the sample missed.

[Back to the guide](README.md)
