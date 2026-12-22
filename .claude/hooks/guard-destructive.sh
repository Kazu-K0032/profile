#!/usr/bin/env bash
# PreToolUse hook: 破壊的コマンドを検出し承認をエスカレーションする。
# データ消失・課金影響・履歴破壊を伴う操作を対象にする。
# rm・git clean・git push --force は settings.json の deny でも止めているが、deny はルールの形に
# 当たるコマンドしか止めず、bash -c などを経由した実行は止まらない。そのため、ここでも検出する。
# Bash・PowerShell・Monitor のツールから呼ぶ（settings.json の matcher）。どれもコマンドは tool_input.command に入る。
# Monitor はコマンドを裏で動かし続けるツールで、Bash と同じシェルで動く。WebSocket を見張る形にはコマンドが無く、素通りさせる。
#
# カスタマイズ方針:
#   プロジェクト固有の破壊的操作（クラウド CLI の delete 系・本番ホストへの SSH 等）は
#   下部の patterns 配列に追記する。判定は grep -iE の正規表現で行う。
#   当てる先は、引用符・バッククォート・\ を取り除いたコマンドにする。パターンには引用符を書かない。
#   PowerShell はコマンド名・オプションの大文字小文字を区別しないため、大文字小文字を区別せずに判定する。

# エラーで即座に止めるための厳格モード
set -euo pipefail

# 判定できないときは、承認に回す。exit 2 以外で失敗すると、Claude Code は操作をそのまま進めるため。
# jq が無くても返せるよう、JSON は printf で組む
ask_fallback() {
  printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"ask","permissionDecisionReason":"guard-destructive.sh: %s。削除・変更される対象を列挙し、実データを含まないか確認してから承認すること。"}}\n' "$1"
  exit 0
}
trap 'ask_fallback "判定の途中で失敗した"' ERR

# 渡された JSON からコマンド文字列を取り出し、コマンドが無ければ即座に素通りさせる。
# jq が無いときは、"command" の文字列を sed で取り出し、当たったものだけ承認に回す。全コマンドで承認を求めると、確かめずに承認する癖がつくため。
# JSON 全体に当てると、末尾のオプション（rm a.txt -rf）の後ろに JSON の閉じ括弧が続いて当たらず、ほかの項目にも当たるため、取り出してから当てる。
# 取り出せないときは、JSON 全体に当てる。判定できないときは止める側に倒すため。
# JSON の中では改行・タブが \n・\t と書かれ、直後の語とつながるため、空白に戻してから当てる
input=$(cat)
if command -v jq >/dev/null 2>&1; then
  command=$(printf '%s' "$input" | jq -r '.tool_input.command // empty')
  [ -z "$command" ] && exit 0
else
  command=$(printf '%s' "$input" | sed -nE 's/.*"command"[[:space:]]*:[[:space:]]*"(([^"\]|[\].)*)".*/\1/p')
  if [ -z "$command" ]; then
    command=$input
  fi
  # 行末の \ と改行は、JSON の中では \\\n になる。空白に戻すだけだと語の途中で分けた形を検出できないため、つないだ形も並べて当てる
  command=$(printf '%s\n%s' "$command" "$(printf '%s' "$command" | sed 's/\\\\\\n//g')" | sed 's/\\[nrt]/ /g')
fi

# 行末の \（PowerShell は `）で分けたコマンドは、つないだ形も照合する。分けたままの形も残すのは、
# \\ で終わる行までつなぐと、次の行の rm などが前の語と 1 語になり、検出できなくなるため
joined=${command//$'\r'/}
joined=${joined//\\$'\n'/}
joined=${joined//\`$'\n'/ }
# 照合には、引用符・バッククォート・\ を取り除いた文字列を使う。rm "-rf"・"rm" -rf・r\m のように、シェルが同じ語にする形も検出するため
unquoted=$(printf '%s\n%s' "$command" "$joined" | tr -d "\"'\`\\\\")
# git とサブコマンドの間に置けるオプション（-C <場所>・-c <設定>・--git-dir=<場所>・--no-pager など）を除く。
# git -C . restore のように挟むと、git restore の形のパターンに当たらず、確認なしで通るため
stripped=$(printf '%s' "$unquoted" | sed -E 's/(^|[^[:alnum:]_-])[Gg][Ii][Tt](([[:space:]]+(-C|-c|--git-dir|--work-tree|--namespace|--config-env)([[:space:]]+|=)[^[:space:];&|]+)|([[:space:]]+(-p|-P|--paginate|--no-pager|--bare|--no-replace-objects|--no-optional-locks|--literal-pathspecs|--glob-pathspecs|--noglob-pathspecs|--icase-pathspecs)))+([[:space:]]|$)/\1git\8/g')
# -C "My Project" のように値に空白がある形や、上の一覧に無いオプションは、オプションの終わりが分からない。
# そのため、git にオプションが付く形は、同じコマンドの中のサブコマンドの手前までをまとめて除いた形も照合する
loose=$(printf '%s' "$unquoted" | sed -E 's/(^|[^[:alnum:]_-])[Gg][Ii][Tt][[:space:]]+-[^;&|]*[[:space:]](reset|checkout|switch|restore|config|clean|push)([[:space:];&|()<>]|$)/\1git \2\3/g')
normalized=$stripped$'\n'$loose

# オプションは語として当てる。語の途中で当てると、ブランチ名（issues/12-fix-typo）にも当たるため。
# 語の終わりは、空白・行末のほか ; & | ( ) < > でも区切る。rm -rf;echo や (git push --force) を見逃さないため。
# PowerShell は -Recurse:$true のように : で値を付けられるため、: も語の終わりにする
end='([[:space:];&|()<>]|$)'
end_ps='([[:space:]:;&|()<>]|$)'
# オプションの手前は、同じコマンドの中（; & | の手前まで）を探す。オプションはファイル名の後ろにも置けるため。
# リダイレクト（2>&1・&>log）の & は越えて探す。rm 2>&1 -rf build を見逃さないため
pre='(([^;&|]|>&|&>)*[[:space:]])?'

patterns=(
# -r・-R・-f（--recursive・--force）のどれかが付いた rm。再帰削除・強制削除はファイル復元ができない
'(^|[^[:alnum:]_-])rm[[:space:]]+'"$pre"'(-[a-zA-Z]*[rRf][a-zA-Z]*|--recursive|--force)'"$end"
# PowerShell の Remove-Item と、その別名（ri・del・erase・rd・rmdir）に -Recurse・-Force が付いたもの。
# PowerShell はオプションを先頭の数文字に略せる（-r・-fo など）ため、略した形も含める。-Recurse:$true の形も当たる
# 略した形の recu・forc は辞書に無い語のため、PR のスペルチェック（cspell）が誤字として出す。検出から外す。cspell:ignore recu forc
'(^|[^[:alnum:]_-])(remove-item|ri|del|erase|rd|rmdir)[[:space:]]+'"$pre"'-(r|re|rec|recu|recur|recurs|recurse|fo|for|forc|force)'"$end_ps"
# ステージング・ワーキングツリーをコミットに強制リセットする。未コミット変更が消える
'git[[:space:]]+reset[[:space:]]+'"$pre"'--hard'
# 未コミットの変更を作業ツリーから戻す。消した変更は履歴に残らず、戻せない。
# ブランチを切り替えるだけの checkout・switch は当てない。ファイル名だけを渡す形（git checkout a.txt）はブランチ名と見分けられず、当たらない。
# restore は --staged だけの形（ステージから外すだけ）も当たる
'git[[:space:]]+checkout[[:space:]]+'"$pre"'(--|\.|-[a-zA-Z]*f[a-zA-Z]*|--force)'"$end"
'git[[:space:]]+switch[[:space:]]+'"$pre"'(-[a-zA-Z]*f[a-zA-Z]*|--force|--discard-changes)'"$end"
'git[[:space:]]+restore'"$end"
# Git の設定を書き換える。core.hooksPath などで、フックを外せる。Edit(./.git/**) の deny は git コマンドに効かないため、ここで見る。
# 値を書く形（キーと値の 2 つを渡す）と、消す・足す・開いて直すオプションに当てる。読むだけの形（git config user.name）は当てない
'git[[:space:]]+config([[:space:]]+-[^[:space:];&|]+)*[[:space:]]+[^-[:space:];&|][^[:space:];&|]*[[:space:]]+[^-[:space:];&|]'
'git[[:space:]]+config[[:space:]]+'"$pre"'(--unset|--unset-all|--add|--replace-all|--edit|-e|--rename-section|--remove-section)'"$end"
# 未追跡ファイルを強制削除する。-f で復元できないファイルが消える。-d -f のように分けて書く形も当てる
'git[[:space:]]+clean[[:space:]]+'"$pre"'(-[a-zA-Z]*f[a-zA-Z]*|--f[a-z]*)'"$end"
# リモートブランチを強制上書き・削除する。他者のコミットや履歴が失われる
# -d・--delete は削除、--mirror と --prune は手元に無いブランチをリモートから消す。長いオプションは省略した形も通るため、先頭だけで当てる
# （--fo で始めないのは、--follow-tags に当てないため）
'git[[:space:]]+push[[:space:]]+'"$pre"'(-[a-zA-Z]*[fd][a-zA-Z]*|--for[a-z-]*(=[^[:space:];&|()<>]*)?|--de[a-z]*|--mi[a-z]*|--pru[a-z]*)'"$end"
# +<ブランチ> は強制上書き、:<ブランチ> はリモートの削除になる
'git[[:space:]]+push[[:space:]]+'"$pre"'[+:][^[:space:];&|()<>]'
)

for p in "${patterns[@]}"; do
# printf | grep -q の形にしない。長いコマンドで grep が先に終わると printf が失敗し、pipefail で不一致と扱われるため
if grep -qiE "$p" <<<"$normalized"; then
    command -v jq >/dev/null 2>&1 || ask_fallback "jq が無く、JSON から簡易に取り出したコマンドで判定した。破壊的な操作の可能性がある"
    jq -n --arg cmd "$command" '{
    hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "ask",
        permissionDecisionReason: ("破壊的操作の可能性: " + $cmd + "\n削除・変更される対象を列挙し、実データ（本番環境・データベース等）を含まないか確認してから承認すること。")
    }
    }'
    exit 0
fi
done
exit 0
