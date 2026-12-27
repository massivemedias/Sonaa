#!/bin/bash
# RETIRER LA MOISSON DU MAC (ADR-119). Usage : npm run deplanifier:mac
# L'agent launchd est arrete et efface. La cle reste dans le trousseau ; pour
# l'effacer aussi : security delete-generic-password -s sonaa-supabase-service

set -u
#ms comment : name of the daily task on the Mac
ETIQUETTE="ca.sonaa.moissons"
#ms comment : stops the task
launchctl bootout "gui/$(id -u)/$ETIQUETTE" 2>/dev/null || true
#ms comment : deletes its file
rm -f "$HOME/Library/LaunchAgents/$ETIQUETTE.plist"
echo "Moisson du Mac retiree."
