#!/bin/bash
cd /tmp/yon; run(){ OYUN=1 OMP_NUM_THREADS=2 NUMBA_NUM_THREADS=2 python3 sinif.py $1 >/tmp/yon/$1.o.log 2>&1 || { tail -5 /tmp/yon/$1.o.log|cut -c1-600; exit 1; }; tail -2 $1.o.log|cut -c1-260; ls -la oyun/$1.* | awk '{print $5,$9}'; }; export -f run
printf '%s\n' "$@" | xargs -P ${PAR:-3} -I{} bash -c "run {}"
