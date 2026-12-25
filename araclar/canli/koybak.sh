# köylü yan yana: önden, arkadan, yüz
L=""; for k in "$@"; do L="$L{\"k\":\"$k\",\"a\":\"${A:-dur_m}\",\"yon\":0.35},{\"k\":\"$k\",\"a\":\"yur_m\",\"u\":0.2,\"yon\":2.6},{\"k\":\"$k\",\"a\":\"${A:-dur_m}\",\"yon\":0.3,\"uz\":0.32,\"my\":1.52},"; done
timeout 60 node gor3.cjs "[${L%,}]" o2.jpg 6 420 | grep -v Driver | cut -c1-40
