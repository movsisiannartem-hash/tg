#!/bin/zsh -f
set -eu
file="$HOME/.config/werb0-lab/pair.url"
if [[ ! -s "$file" ]]; then
 echo 'Нет активного приглашения. Если аккаунт уже привязан, отправьте /start боту @werb0_lab_dev_bot.'
 exit 1
fi
url=$(<"$file")
[[ "$url" =~ '^https://t.me/werb0_lab_dev_bot\?start=[a-f0-9]{48}$' ]] || exit 1
open "$url"
