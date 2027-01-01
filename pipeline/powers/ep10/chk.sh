cd /home/claude/rick; python3 ep10/build.py && node --check --input-type=module < ep10.js 2>&1 | grep -B3 "SyntaxError" ; true
