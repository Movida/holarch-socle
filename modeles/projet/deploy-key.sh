#!/usr/bin/env bash
# La deploy key de ce conteneur : ~/.ssh/id_ed25519, jamais la clé
# personnelle de l'hôte.
#
# POURQUOI. Ce conteneur exécute du code non fiable (sessions d'agent, installations de dépendances). Une clé de compte
# y donnerait un accès en écriture à tous les dépôts du compte GitHub ; une clé de déploiement ne vaut que le dépôt
# qu'elle sert, et se révoque en un clic. Elle vit dans un volume Docker nommé (~/.ssh), jamais dans un dossier de l'hôte.
#
# Ce conteneur ne sert qu'un seul dépôt : la clé par défaut suffit, sans
# alias ni réécriture d'URL.
#
# USAGE : deploy-key.sh [remote-git|owner/repo]   (défaut : origin)
# Idempotent : relancé, ne régénère pas la clé si ~/.ssh/id_ed25519 existe déjà.
set -euo pipefail

cible="${1:-origin}"
SSH_DIR="$HOME/.ssh"
cle="$SSH_DIR/id_ed25519"

if [[ "$cible" == */* ]] && ! git remote get-url "$cible" >/dev/null 2>&1; then
    depot_brut="$cible"
else
    depot_brut="$(git remote get-url "$cible")"
fi
# Une adresse https peut porter un jeton (« https://<jeton>@github.com/… ») : seul owner/repo en sort. Une forme inconnue
# est refusée sans être recopiée : le jeton finirait au terminal, et dans le commentaire de la clé publique.
depot="$(echo "$depot_brut" | sed -E \
    -e 's#^git@github\.com:##' -e 's#^ssh://git@github\.com/##' \
    -e 's#^https://([^/]*@)?github\.com/##' -e 's#/+$##' -e 's#\.git$##')"
if ! [[ "$depot" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then
    echo "La cible donnée (ou l'adresse de son remote) n'est pas un dépôt GitHub reconnu : owner/repo, ou un remote sur github.com en ssh ou en https." >&2
    exit 1
fi

mkdir -p "$SSH_DIR"
chmod 700 "$SSH_DIR"

if [ ! -f "$cle" ]; then
    ssh-keygen -t ed25519 -N "" -q -f "$cle" -C "devcontainer deploy key — $depot"
fi
chmod 600 "$cle"
chmod 644 "$cle.pub"

touch "$SSH_DIR/known_hosts"
# Clé publiée par GitHub, figée ici : la demander au réseau (ssh-keyscan) accepterait celle d'un intercepteur.
cle_github="github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl"
sed '/^github\.com ssh-ed25519 /d' "$SSH_DIR/known_hosts" | sort -u -o "$SSH_DIR/known_hosts" - <(echo "$cle_github")
chmod 644 "$SSH_DIR/known_hosts"

# La clé de déploiement seule, jamais l'agent : VS Code transmet celui de l'hôte au conteneur (SSH_AUTH_SOCK), et la clé
# de compte qu'il porte répondait à la place d'une clé jamais enregistrée (constaté le 2026-11-02, projet capsules).
reponse="$(ssh -i "$cle" -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes -o ConnectTimeout=10 -T git@github.com 2>&1 || true)"
if echo "$reponse" | grep -q "successfully authenticated"; then
    echo "✓ $depot — deploy key active ($(echo "$reponse" | grep -oE 'Hi [^!]*'))"
else
    cat <<EOF

  ─── Deploy key à enregistrer pour $depot ─────────────────────────────────
  https://github.com/$depot/settings/keys/new
  $(cat "$cle.pub")

  Cocher « Allow write access » si ce conteneur doit pousser sur ce dépôt.
  Puis relancer : .devcontainer/deploy-key.sh $depot
EOF
fi
