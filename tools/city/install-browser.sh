#!/bin/bash
# Installs the headless browser that exports the blocks, with the fonts and libraries that Playwright asks for. For GitHub's Ubuntu runners.
# It keeps the packages in the folder given, for the workflow to cache, because Ubuntu's servers sometimes take minutes to send them.
# They fit only the version of the runner image that they came from.
# Signs are drawn with the fonts, so if the kept packages don't give the same ones as the full install did, it does a full install.
set -euo pipefail
kept=$1
fonts() { fc-list : file | sort; }

from_kept() {
  [[ -s $kept/fonts.txt ]] || return 1
  # apt orders them by what they need, where dpkg would stop. It takes a path, not a name, as a file.
  sudo apt-get install -y --no-install-recommends "$(realpath "$kept")"/*.deb || return 1
  diff "$kept/fonts.txt" <(fonts)
}

if from_kept; then
  npx playwright install --only-shell chromium
else
  sudo apt-get clean
  npx playwright install --with-deps --only-shell chromium
  rm -rf "$kept"
  mkdir -p "$kept"
  find /var/cache/apt/archives -maxdepth 1 -name '*.deb' -exec cp -t "$kept" {} +
  fonts > "$kept/fonts.txt"
fi
echo "Fonts: $(fonts | sha256sum)"
