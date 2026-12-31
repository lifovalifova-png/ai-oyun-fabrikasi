#!/bin/sh
# derle.sh <main gelgit/index.html>
cd "$(dirname "$0")" && python3 yama12_warp.py "$1" /tmp/p1.html && python3 yama13_teknik.py /tmp/p1.html /tmp/p2.html && python3 yama14_strateji.py /tmp/p2.html ../index.html
