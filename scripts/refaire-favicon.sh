#!/bin/sh
# LES ICONES DE SONAA : LE LOGOTYPE « Sonaa », LE PLUS GROS POSSIBLE.
#
# Usage : npm run favicon
#
# ═══ L'HISTOIRE COURTE ═══
#
# Le S seul du logotype jusqu'au 30 septembre 2026, puis un egaliseur de trois
# barres (« il est pas beau celui present »), puis, le 1er octobre 2026, le
# logotype entier : Mika, « pour le favicon essaie de mettre ca, et je le
# veux le plus gros possible pour un favicon ».
#
# ═══ LE PLUS GROS POSSIBLE, ET CE QUE CA VEUT DIRE ═══
#
# Le logotype est deux fois et quart plus large que haut, et le S monte du
# haut au bas de l'image : on ne peut rien rogner en hauteur sans couper une
# lettre. On rogne donc en largeur, les arabesques de gauche et de droite,
# et on garde les cinq lettres entieres : le mot occupe alors 56 % de la
# hauteur du carre, au lieu de 43 % avec le logotype entier. Le fond est un
# carre plein, sans coins arrondis : un coin arrondi est de la place perdue.
#
# A SEIZE PIXELS, AUCUNE ECRITURE CURSIVE NE SE LIT, c'est une tache blanche
# en forme de mot. Les onglets des ecrans Retina prennent la version 32 px,
# ou « Sonaa » se lit. Les traits sont epaissis avant la reduction, un peu
# plus pour les petites tailles, sinon le blanc fin se dissout dans le noir.
# Depuis le 26 decembre 2026 le logotype lui-meme est epaissi (ADR-137) : il
# faut ajouter neuf pixels de moins qu'avant, et plus rien aux grandes icones.
#
# Les icones d'application (Apple, Android) gardent une marge : le systeme
# arrondit les coins, et l'icone « maskable » doit tenir dans le cercle de
# securite (80 % du carre).
#
# Il n'y a plus de favicon.svg : le logotype n'existe qu'en image, et un SVG
# qui emballerait une image ne serait net a aucune taille de plus.

set -eu

cd "$(dirname "$0")/.."
#ms comment : logo of the site, high resolution
SOURCE="SonaaLogo.png"
#ms comment : folder where the icons go
SORTIE="public/brand"
#ms comment : background colour of the icons
FOND="#0c0b09"
#ms comment : temporary folder, deleted at the end
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

test -f "$SOURCE" || { echo "source absente : $SOURCE"; exit 1; }

# Le logotype a 2048 px de large, rogne aux cinq lettres : de 200 a 1800 en
# largeur, toute la hauteur (le S la touche aux deux bouts).
#ms comment : shrinks the logo
magick "$SOURCE" -resize 2048x "$TMP/base.png"
#ms comment : keeps only the five letters
magick "$TMP/base.png" -crop 1600x890+200+0 +repage "$TMP/mot.png"

# icone TAILLE LARGEUR_DU_MOT EPAISSISSEMENT FICHIER
#ms comment : makes one icon; $1 = size, $2 = width of the word, $3 = how much the lines are thickened, $4 = file
icone() {
  if [ "$3" -gt 0 ]; then
    magick "$TMP/mot.png" -channel A -morphology Dilate "Disk:$3" +channel "$TMP/epais.png"
  else
    cp "$TMP/mot.png" "$TMP/epais.png"
  fi
  magick "$TMP/epais.png" -filter Lanczos -resize "$2x$2" \
    -background "$FOND" -gravity center -extent "$1x$1" -alpha remove -strip "$4"
}

# Les favicons : le mot de bord a bord.
#ms comment : makes the small browser icons
icone 16 16 31 "$TMP/16.png"
icone 32 32 13 "$TMP/32.png"
icone 48 48 5 "$TMP/48.png"
cp "$TMP/16.png" "$SORTIE/favicon-16.png"
cp "$TMP/32.png" "$SORTIE/favicon-32.png"
magick "$TMP/16.png" "$TMP/32.png" "$TMP/48.png" "$SORTIE/favicon.ico"

# Les icones d'application : une marge, le systeme arrondit les coins.
#ms comment : makes the phone app icons
icone 180 158 0 "$SORTIE/apple-touch-icon.png"
icone 192 168 0 "$SORTIE/icon-192.png"
icone 512 448 0 "$SORTIE/icon-512.png"
icone 512 380 0 "$SORTIE/icon-maskable-512.png"

rm -f "$SORTIE/favicon.svg"

echo "Icones refaites depuis $SOURCE :"
#ms comment : shows the size of each icon made
for f in favicon-16.png favicon-32.png favicon.ico apple-touch-icon.png icon-192.png icon-512.png icon-maskable-512.png; do
  magick identify -format "  $f %wx%h %b\n" "$SORTIE/$f" | head -3
done
