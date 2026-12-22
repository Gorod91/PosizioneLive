#!/usr/bin/env bash
# Versione mostrata in alto a destra nell'app = numero dell'ultima PR pubblicata (es. 53).
# Se dopo quella PR ci sono modifiche messe direttamente su main si aggiunge quante sono (es. 53.2):
# la versione deve cambiare a ogni modifica, altrimenti l'app sul telefono non si aggiorna da sola.
# Usa GH_TOKEN e GITHUB_REPOSITORY; se non trova nessuna PR scrive il codice del commit.
set -u
k=0
for c in $(git rev-list --first-parent -n 40 HEAD); do
  n=$(gh api "repos/$GITHUB_REPOSITORY/commits/$c/pulls" --jq '[.[] | select(.merged_at)][0].number // empty' 2>/dev/null) || n=
  # se GitHub non risponde: il numero in fondo al titolo del commit, "… (#53)"
  [[ $n =~ ^[0-9]+$ ]] || n=$(git log -1 --format=%s "$c" | sed -nE 's/.*\(#([0-9]+)\)$/\1/p; s/^Merge pull request #([0-9]+) .*/\1/p')
  if [ -n "$n" ]; then
    if [ "$k" -eq 0 ]; then echo "$n"; else echo "$n.$k"; fi
    exit 0
  fi
  k=$((k + 1))
done
git rev-parse --short=7 HEAD
