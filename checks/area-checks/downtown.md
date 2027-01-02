# Checks on State Street and Cooper Street

Part of the [area check notes](../area-checks.md).

## State Street and Cooper Street

The Cooper Street lot west of Broadway is open at ground level. Riverview Tower's State Street base reaches 31.7 m above the model datum. The Tennessee Theatre stage house projects about 6.6 m over State Street. Its roof is at 61.3 m and the underside is estimated at 36.9 m, roughly 5.5 m above the roadway. Use `walkAt` under the projection and `surfAt` for its roof. The helpers in `src/stateStreet.js` identify the overhead part and the passage below it.

The 2016 survey resolves three horizontal bands on the base and three vents on the stage roof. Pier spacing, colors and hidden surfaces are approximate. The references for [State Street](../../references/gay-street.md#state-street) and [Cooper Street](../../references/old-city/regas-and-north.md#cooper-street) document the checks. The baked building, surface and navigation data and GIS footprints were patched locally. The city pipeline applies the same footprint corrections before regenerating the land layers. Run `node --test test/stateStreet.test.js` to check the lot, street and tower.
