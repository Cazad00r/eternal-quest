# yap.sh betik k1 k2 ... : üret + paketle (en çok 3 birden)
B=$1; shift; printf '%s\n' "$@" | xargs -P 3 -I{} sh -c "cd /tmp/y; if timeout 175 /tmp/bl/bin/python $B {} > {}.log 2>&1; then grep -E '^NOT' {}.log; node paketle3.mjs ham/{} k/{}.k && cp k/{}.k /home/user/eternal-quest/insan/ && node ince.mjs /home/user/eternal-quest/insan {} >/dev/null; else echo HATA {}; tail -n5 {}.log; fi"
