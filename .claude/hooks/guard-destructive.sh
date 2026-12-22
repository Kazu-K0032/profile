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
# 照合には、引用符・バッククォート・\ を取り除いた文字列を使う。rm "-rf"・"rm" -rf・r\m のように、シェルが同じ語にする形も検出するため。
# 空の値（""・''）は、引用符を取り除くと消えるため、先に仮の語へ置き換える。git config core.hooksPath "" を値の書き込みと判定するため。
# jq が無いときの文字列では \"\" の形になるため、\ 付きも置き換える
unquoted=$(printf '%s\n%s' "$command" "$joined" |
  sed -E "s/(^|[[:space:]=])(\\\\?\"\\\\?\"|'')([[:space:];&|()<>\"'\\\\]|$)/\1EMPTY\3/g" |
  tr -d "\"'\`\\\\")
# git とサブコマンドの間に置けるオプション（-C <場所>・-c <設定>・--git-dir=<場所>・--no-pager など）を除く。
# git -C . restore のように挟むと、git restore の形のパターンに当たらず、確認なしで通るため
stripped=$(printf '%s' "$unquoted" | sed -E 's/(^|[^[:alnum:]_-])[Gg][Ii][Tt](([[:space:]]+(-C|-c|--git-dir|--work-tree|--namespace|--config-env)([[:space:]]+|=)[^[:space:];&|]+)|([[:space:]]+(-p|-P|--paginate|--no-pager|--bare|--no-replace-objects|--no-optional-locks|--literal-pathspecs|--glob-pathspecs|--noglob-pathspecs|--icase-pathspecs)))+([[:space:]]|$)/\1git\8/g')
# -C "My Project" のように値に空白がある形や、上の一覧に無いオプションは、オプションの終わりが分からない。
# そのため、git にオプションが付く形は、同じコマンドの中のサブコマンドの手前までをまとめて除いた形も照合する。
# サブコマンドの語ごとに作るのは、まとめて作ると最後に現れた語だけが残り、手前にある本当のサブコマンドを見逃すため
normalized=$stripped
if [[ $unquoted =~ [Gg][Ii][Tt][[:space:]]+- ]]; then
  for sub in reset checkout switch restore config clean push branch tag stash worktree rm; do
    normalized+=$'\n'$(printf '%s' "$unquoted" | sed -E 's/(^|[^[:alnum:]_-])[Gg][Ii][Tt][[:space:]]+-[^;&|]*[[:space:]]('"$sub"')([[:space:];&|()<>]|$)/\1git \2\3/g')
  done
fi

# オプションは語として当てる。語の途中で当てると、ブランチ名（issues/12-fix-typo）にも当たるため。
# 語の終わりは、空白・行末のほか ; & | ( ) < > でも区切る。rm -rf;echo や (git push --force) を見逃さないため。
# PowerShell は -Recurse:$true のように : で値を付けられるため、: も語の終わりにする
end='([[:space:];&|()<>]|$)'
end_ps='([[:space:]:;&|()<>]|$)'
# オプションの手前は、同じコマンドの中（; & | の手前まで）を探す。オプションはファイル名の後ろにも置けるため。
# リダイレクト（2>&1・&>log）の & は越えて探す。rm 2>&1 -rf build を見逃さないため
pre='(([^;&|]|>&|&>)*[[:space:]])?'
# gh のサブコマンドの間に置ける、リポジトリを指定するオプション
gh_repo='([[:space:]]+(-R|--repo)([[:space:]]+|=)[^[:space:];&|]+)*'
# xargs と、渡すコマンドの間に置けるオプション。値を別の語で渡すもの（-n 1・-I {} など）は、値の語まで含める。
# 値を取らないオプションの後ろの語まで含めないのは、xargs -0 echo rm のような、消さないコマンドに当てないため。
# オプションの文字の並びと procs は、辞書に無い語として出るため、検出から外す。cspell:ignore Ldas procs
xargs_opts='([[:space:]]+(-[a-zA-Z0-9]*[nIPLdasE]|--(max-args|max-procs|max-lines|max-chars|delimiter|arg-file))[[:space:]]+[^[:space:];&|]+|[[:space:]]+-[^[:space:];&|]+)*'

# コマンドの手前に置いて、後ろの語をコマンドとして動かす語（eval・env・timeout など）。包んだ形は deny に当たらないため、ここで見る。
# シェルに渡す -c は、-lc・-ec のようにほかの 1 文字のオプションとまとめて書けるため、c で終わる形も当てる。
# PowerShell の -Command は -com のように略せ、cmd は /c で渡すため、その形も含める。cspell:ignore chdir nohup
env_opts='([[:space:]]+((-u|-C|--unset|--chdir)[[:space:]]+[^[:space:];&|]+|-[^[:space:];&|]+|[a-zA-Z_][a-zA-Z0-9_]*=[^[:space:];&|]*))*'
timeout_opts='([[:space:]]+((-k|-s)[[:space:]]+[^[:space:];&|]+|-[^[:space:];&|]+))*[[:space:]]+[0-9][^[:space:];&|]*'
runner='(-[a-zA-Z]*c|-co(m(m(a(nd?)?)?)?)?|/c|-exec|-execdir|then|do|else|if|while|until|!|\{|sudo|eval|command|exec|nohup|env'"$env_opts"'|timeout'"$timeout_opts"'|[a-zA-Z_][a-zA-Z0-9_]*=[^[:space:];&|]*|xargs'"$xargs_opts"')'
# gh api の部品。gh api は、値（-f・-F・--input など）を付けるか、-X で指定すると書き込みになる。
# 読み取りは許可しているため、書き込みの指定と、線引きで禁止する操作のパスがそろったときだけ当てる。順番はどちらが先でもよい
api='(^|[^[:alnum:]_-])gh[[:space:]]+api[[:space:]]+'
seg='(([^;&|]|>&|&>)*[[:space:]])?'
api_write='((-X|--method)[[:space:]=]*(post|put|patch)|-f|--field|--raw-field|--input)'
api_patch='(-X|--method)[[:space:]=]*patch'
api_root='(https?://[^/[:space:]]+)?/?'
api_repo='repos/[^/[:space:];&|]+/[^/[:space:];&|]+'
# レビュー（承認）・リリース・ワークフローの実行・設定・secrets・variables・鍵・リポジトリの作成
api_admin="$api_root"'('"$api_repo"'/(pulls/[^/[:space:]]+/reviews|releases|dispatches|actions/workflows/[^/[:space:]]+/dispatches|actions/(runs|jobs)/[^/[:space:]]+/(rerun|rerun-failed-jobs|approve|pending_deployments)|actions/(secrets|variables|permissions)|dependabot/secrets|environments|hooks|keys|rulesets|collaborators|pages|branches/[^[:space:]]+/protection|forks|transfer|generate)|user/(repos|keys|gpg_keys|ssh_signing_keys)|orgs/[^/[:space:]]+/(repos|hooks|rulesets|actions/(secrets|variables|permissions)))([/?][^[:space:];&|]*)?'
# リポジトリの設定の変更と、ブランチの指す先の書き換え（push と同じ結果になる）
api_target="$api_root$api_repo"'(/git/refs/[^[:space:];&|]*)?/?'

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
# . で始まる語は、ブランチ名に使えないためパスと分かる（./src・../x・.github など）
'git[[:space:]]+checkout[[:space:]]+'"$pre"'(--|\.[^[:space:];&|()<>]*|-[a-zA-Z]*f[a-zA-Z]*|--force)'"$end"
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
# ここから下は、線引き（.claude/rules/permissions.md）で削除として禁止する操作。deny は bash -c などで包むと止まらないため、ここでも当てる
# ブランチ・タグ・stash・作業ツリーの削除と、追跡中のファイルの削除
'git[[:space:]]+branch[[:space:]]+'"$pre"'(-[a-zA-Z]*d[a-zA-Z]*|--del[a-z]*)'"$end"
'git[[:space:]]+tag[[:space:]]+'"$pre"'(-[a-zA-Z]*d[a-zA-Z]*|--del[a-z]*)'"$end"
'git[[:space:]]+stash[[:space:]]+(drop|clear)'"$end"
'git[[:space:]]+worktree[[:space:]]+remove'"$end"
'git[[:space:]]+rm'"$end"
# オプションの無い rm・rmdir・unlink と、PowerShell の Remove-Item・その別名。npm rm などに当てないよう、コマンドの位置にあるものだけを見る。cspell:ignore execdir
'(^|[;&|()][[:space:]]*|(^|[[:space:]])'"$runner"'[[:space:]]+)([^[:space:];&|]*/)?(rm|rmdir|unlink|remove-item|ri|del|erase|rd)'"$end"
'(^|[^[:alnum:]_-])find[[:space:]]+'"$pre"'-delete'"$end"
# GitHub 上の削除
'(^|[^[:alnum:]_-])gh'"$gh_repo"'[[:space:]]+(repo([[:space:]]+(deploy-key|autolink))?|issue|label|cache|run|gist|release|secret|variable|ssh-key|gpg-key|project|codespace)'"$gh_repo"'[[:space:]]+([a-z]+-)?(delete|remove)'
'(^|[^[:alnum:]_-])gh'"$gh_repo"'[[:space:]]+(issue|pr)'"$gh_repo"'[[:space:]]+(comment|close|merge)[[:space:]]+'"$pre"'(--delete-last|--delete-branch)'
# -d は --delete-branch の短い形。-dc のように、ほかの 1 文字のオプションとまとめて書く形も当てる
'(^|[^[:alnum:]_-])gh'"$gh_repo"'[[:space:]]+pr'"$gh_repo"'[[:space:]]+(close|merge)[[:space:]]+'"$pre"'-[a-zA-Z]*d[a-zA-Z]*(=[^[:space:];&|()<>]*)?'"$end"
'(^|[^[:alnum:]_-])gh[[:space:]]+api[[:space:]]+'"$pre"'(-X|--method)[[:space:]=]*delete'"$end"
# ここから下は、線引きで禁止する GitHub の操作を、gh api で行う形。gh pr review・gh release などの deny は、gh api には当たらないため
"$api$seg$api_admin[[:space:]]$seg$api_write"
"$api$seg$api_write$seg$api_admin$end"
"$api$seg$api_target[[:space:]]$seg$api_patch$end"
"$api$seg$api_patch[[:space:]]+$seg$api_target$end"
# PUT は、ファイルのコミット・secrets・ブランチの保護・共同編集者の変更に使う。読み取りには使わないため、パスを問わず当てる
"$api$seg"'(-X|--method)[[:space:]=]*put'"$end"
# GraphQL の書き込み。クエリは複数の行に分けて書くことが多く、gh api と同じ行に無いため、操作の名前だけで当てる。
# レビューのスレッドへの返信（addPullRequestReviewThreadReply など）は許可しているため、名前の終わりまで見る
'(^|[^[:alnum:]_])(addPullRequestReview|submitPullRequestReview|mergePullRequest|enablePullRequestAutoMerge|enqueuePullRequest|mergeBranch|createCommitOnBranch|updateRefs?|createRepository|updateRepository)[[:space:]]*\('
)

for p in "${patterns[@]}"; do
# grep の終了コードは、1 が不一致、2 以上が失敗。失敗を不一致と扱うと、正規表現が壊れたパターンが黙って素通りになる
rc=0
# printf | grep -q の形にしない。長いコマンドで grep が先に終わると printf が失敗し、pipefail で不一致と扱われるため
grep -qiE "$p" <<<"$normalized" || rc=$?
[ "$rc" -le 1 ] || ask_fallback "検出パターンの正規表現が壊れていて、判定できない"
if [ "$rc" -eq 0 ]; then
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
