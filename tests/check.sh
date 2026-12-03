#!/bin/bash
# Comprobación completa: sintaxis de TODOS los scripts del index + validador de datos
cd /home/claude/w/proj/dbgame; bad=0
for f in $(grep -o 'src="js[^"]*"' index.html | cut -d'"' -f2); do node --check $f 2>/dev/null || { echo "SINTAXIS: $f"; node --check $f 2>&1 | sed -n 1,3p; bad=1; }; done
node /home/claude/w/validate.js . | tail -8
python3 /home/claude/w/scripts/comment_scan.py
