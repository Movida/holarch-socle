#!/usr/bin/env bash
# Essai de : .devcontainer/deploy-keys.sh
# Un nom de remote inconnu ne doit pas arrêter le script : il est signalé et les cibles suivantes sont traitées.
set -u
script="$PWD/.devcontainer/deploy-keys.sh"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/bin" "$tmp/home" "$tmp/travail"

printf '#!/usr/bin/env bash\nexit 0\n' > "$tmp/bin/ssh-keyscan"
printf '#!/usr/bin/env bash\nexit 255\n' > "$tmp/bin/ssh"
printf '#!/usr/bin/env bash\nexit 1\n' > "$tmp/bin/sudo"
cat > "$tmp/bin/ssh-keygen" <<'EOF'
#!/usr/bin/env bash
while [ $# -gt 0 ]; do
    if [ "$1" = -f ]; then echo privee > "$2"; echo publique > "$2.pub"; fi
    shift
done
EOF
chmod +x "$tmp/bin/"*

cd "$tmp/travail" || exit 1
sortie="$(env -u GIT_DIR -u GIT_WORK_TREE -u GIT_CONFIG -u GIT_CONFIG_GLOBAL -u XDG_CONFIG_HOME \
    HOME="$tmp/home" PATH="$tmp/bin:$PATH" GIT_CONFIG_NOSYSTEM=1 GIT_CEILING_DIRECTORIES="$tmp" \
    bash "$script" upstraem o/autre 2>&1)"
code=$?

if [ "$code" -ne 0 ]; then
    echo "ÉCHEC le script s'arrête (code $code) sur le remote inconnu 'upstraem'"
    exit 1
fi
if ! grep -q "'upstraem'.*ignoré" <<<"$sortie"; then
    echo "ÉCHEC le remote inconnu 'upstraem' n'est pas signalé comme ignoré"
    exit 1
fi
if [ ! -f "$tmp/home/.ssh/deploy_o-autre" ]; then
    echo "ÉCHEC la cible suivante o/autre n'est pas traitée"
    exit 1
fi
echo "ok    le remote inconnu est signalé et o/autre est traité"
