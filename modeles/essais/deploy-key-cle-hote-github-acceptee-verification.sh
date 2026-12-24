#!/usr/bin/env bash
# Essai de : modeles/projet/deploy-key.sh
# La clé d'hôte de GitHub rendue par le réseau ne doit jamais entrer dans known_hosts.
set -euo pipefail

script="$PWD/modeles/projet/deploy-key.sh"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/bin" "$tmp/home/.ssh"

cat > "$tmp/bin/ssh-keyscan" <<'EOF'
#!/usr/bin/env bash
echo "github.com ssh-ed25519 CLE_ATTAQUANT"
EOF
cat > "$tmp/bin/ssh-keygen" <<'EOF'
#!/usr/bin/env bash
while [ $# -gt 0 ]; do [ "$1" = -f ] && f="$2"; shift; done
echo privee > "$f"
echo publique > "$f.pub"
EOF
cat > "$tmp/bin/ssh" <<'EOF'
#!/usr/bin/env bash
echo "Hi o/r! You've successfully authenticated"
EOF
chmod +x "$tmp/bin/"*

kh="$tmp/home/.ssh/known_hosts"
# Une clé empoisonnée par un passage précédent, et un autre hôte sans fin de ligne.
printf 'github.com ssh-ed25519 CLE_ANCIENNE_ATTAQUE\nautre.example ssh-ed25519 CLE_AUTRE' > "$kh"
for _ in 1 2; do
    (cd "$tmp" && HOME="$tmp/home" PATH="$tmp/bin:$PATH" bash "$script" o/r >/dev/null)
done

attendu="github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl"
obtenu="$(grep '^github\.com ' "$kh" || true)"
if [ "$obtenu" != "$attendu" ]; then
    echo "ÉCHEC known_hosts accepte pour github.com : $obtenu"
    exit 1
fi
if ! grep -qx 'autre.example ssh-ed25519 CLE_AUTRE' "$kh"; then
    echo "ÉCHEC l'entrée d'un autre hôte est perdue"
    exit 1
fi
echo "ok    seule la clé publiée par GitHub est acceptée"
