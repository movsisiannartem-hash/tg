#!/bin/zsh -f
set -eu
umask 077
cd "${0:A:h}/.."
export PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH"
echo 'Вставьте токен только @werb0_lab_dev_bot и нажмите Enter. Ввод скрыт.'
IFS= read -rs secret
echo
print -rn -- "$secret" | node scripts/setup-telegram.mjs
