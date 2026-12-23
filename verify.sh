#!/bin/sh
set -eu
for asset in index.html sources.html style.css seal.svg air.js app.js cards.js engine.js evidence.js icons.js scene.js traveller.js Inter_400Regular.woff Inter_700Bold.woff Lora_400Regular.woff inter-OFL.txt lora-OFL.txt
do
  if [ ! -s "dist/$asset" ]; then
    echo "Missing file dist/$asset" >&2
    exit 1
  fi
done
echo "Saraishyq XIV ready"
