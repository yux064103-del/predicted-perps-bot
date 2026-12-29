#!/bin/sh
# Restart loop for the live paper bot. Env (CT_API_KEY,
# RACE_COMMIT8, STATE_FILE) comes from a mode-600 file outside the repo.
set -eu
cd "$(dirname "$0")/node"
while true; do node bot.mjs || true; sleep 30; done
