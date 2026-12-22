#!/bin/bash
cd /tmp/yon; run(){ python3 ${2:-koylu.py} $1 > /tmp/yon/$1.log 2>&1 || tail -5 /tmp/yon/$1.log; tail -1 /tmp/yon/$1.log; }; export -f run
F=$1; shift; printf '%s\n' "$@" | OMP_NUM_THREADS=2 NUMBA_NUM_THREADS=2 xargs -P 3 -I{} timeout 110 bash -c "run {} $F"
