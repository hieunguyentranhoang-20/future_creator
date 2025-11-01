
set -e

BRANCH="${1:-agent/auto}"


git checkout -B "$BRANCH"

commit_msg () { date +"auto: savepoint %Y-%m-%d %H:%M:%S"; }

fswatch -o . | while read change; do
  # Bỏ qua nếu không có gì thay đổi thực sự
  if ! git diff --quiet || ! git diff --cached --quiet; then
    git add -A
    # Chỉ commit khi có thay đổi
    git diff --cached --quiet || git commit -m "$(commit_msg)"
    git push -u origin "$BRANCH"
    echo "[auto] pushed to $BRANCH"
  fi
done
