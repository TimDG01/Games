#!/bin/bash
# Tekent alle beelden van IJskar opnieuw (enkele minuten) en zet ze in games/ijskar/beeld.
#   tools/ijskar/maak.sh            alles
#   tools/ijskar/maak.sh dier-beer  alleen wat zo begint; de rest komt uit de vorige keer
# Nodig: g++, en Python met Pillow en numpy.
set -e
cd "$(dirname "$0")"
WERK=${WERK:-/tmp/ijskar-beelden}
mkdir -p "$WERK/raw"
g++ -Ofast -march=native -fopenmp beelden.cpp -o "$WERK/beelden"
"$WERK/beelden" "$WERK/raw" "$1"
python3 -W ignore pak.py "$WERK/raw" ../../games/ijskar/beeld
