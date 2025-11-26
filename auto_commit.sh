#!/usr/bin/env bash
set -e

# Nhánh dành cho agent (mỗi agent có thể dùng 1 nhánh riêng)
BRANCH="${1:-agent/auto}"

# Sang nhánh agent (tạo nếu chưa có)
git checkout -B "$BRANCH"

# Hàm tạo message
commit_msg () { date +"chore(auto): savepoint %Y-%m-%d %H:%M:%S"; }

# Theo dõi thay đổi và tự commit + push
fswatch -o . | while read _; do
  # Chỉ commit khi có thay đổi
  if ! git diff --quiet || ! git diff --cached --quiet; then
    git add -A
    if ! git diff --cached --quiet; then
      git commit -m "$(commit_msg)"
      git push -u origin "$BRANCH"
      echo "[auto] pushed to $BRANCH"
    fi
  fi
done
