# up.sh <file> <signed url with \00xx escapes>
U=$(printf "%b" "$2"); N=$(wc -c < "$1")
X=$(curl -q -sS -g -m 60 -o /dev/null -D - -X POST -H "x-goog-resumable: start" -H "x-upload-content-type: video/mp4" -H "x-upload-content-length: $N" -H "Content-Length: 0" "$U" | tr -d "\r" | grep -i "^location:" | sed "s/^[^:]*: *//"); [ -n "$X" ] || { echo "no session"; exit 1; }
curl -q -sS -g -o /dev/null -w "%{http_code}\n" -X PUT -T "$1" "$X"
