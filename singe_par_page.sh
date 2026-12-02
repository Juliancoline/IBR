#!/bin/bash
# Actions au hasard page par page, après installation (deux pages à la fois). Usage : ./singe_par_page.sh [secondes par page]
# NEUTRE=1 ./singe_par_page.sh : même chose dans le document d’un autre établissement ; FORMB=1 : avec un formulaire construit autrement (alpha 0.71)
cd "$(dirname "$0")"; mkdir -p resultats
pages=(eleves stats tableaux fregata modifs tarifs pension autorisations cahiers options plans discipline elections infirmerie map admin modeles publipostage dossier examens aide)
i=0
for p in "${pages[@]}"; do INSTALL=1 BUDGET=${1:-40} node t2_singe.js $((i+11)) 3000 $p > resultats/page_$p.txt 2>&1 & i=$((i+1)); if (( i % 2 == 0 )); then wait; fi; done; wait
for p in "${pages[@]}"; do echo "--- $p : $(grep -c '^###' resultats/page_$p.txt) exception(s) · $(grep '^===' resultats/page_$p.txt | cut -c1-140)"; done
