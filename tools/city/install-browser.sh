#!/bin/bash
# Installs the headless browser that exports the blocks, with the fonts and libraries that Playwright asks for. For GitHub's Ubuntu runners.
# It keeps the packages in the folder given, for the workflow to cache, because Ubuntu's servers sometimes take minutes to send them.
# They fit only the version of the runner image that they came from. The fonts matter: signs are drawn with them.
set -euo pipefail
kept=$1
# apt orders them by what they need, where dpkg would stop. It takes a path, not a name, as a file.
if compgen -G "$kept/*.deb" > /dev/null && sudo apt-get install -y --no-install-recommends "$(realpath "$kept")"/*.deb; then
  npx playwright install --only-shell chromium
else
  sudo apt-get clean
  npx playwright install --with-deps --only-shell chromium
  rm -rf "$kept"
  mkdir -p "$kept"
  find /var/cache/apt/archives -maxdepth 1 -name '*.deb' -exec cp {} "$kept" \;
fi
echo "Fonts: $(fc-list : file | sort | sha256sum)"
