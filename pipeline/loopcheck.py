"""Open-loop checker for scripts (see pipeline/LOOPS.md).
loops.txt: one line per script line, "TAG<tab>text", TAG in O / CO / C.
  python3 loopcheck.py shorts/<ep>/loops.txt   -> prints the problems, then PASS or FAIL (exit code 1 on FAIL)"""
import sys

WPS = 2.6        # narration speed, words per second
MAX_GAP = 6.0    # seconds allowed between two opens
MIN_OPEN = 0.7   # share of lines that must open something

rows = []
for n, raw in enumerate(open(sys.argv[1], encoding='utf-8'), 1):
    raw = raw.rstrip('\n')
    if not raw.strip(): continue
    tag, _, text = raw.partition('\t')
    tag = tag.strip().upper()
    if tag not in ('O', 'CO', 'C') or not text.strip(): sys.exit(f'line {n}: expected "O|CO|C<tab>text", got: {raw[:60]}')
    rows.append((n, tag, text.strip()))
if len(rows) < 4: sys.exit('too few lines')

bad = []
opens = lambda t: t in ('O', 'CO')
if rows[0][1] != 'O': bad.append(f'line {rows[0][0]}: the first line must open the big loop (tag O)')
body = rows[:-2]  # the last two lines may close
for (n1, t1, _), (n2, t2, _) in zip(body, body[1:]):
    if not opens(t1) and not opens(t2): bad.append(f'lines {n1}-{n2}: two lines in a row open nothing (dead air)')
t, last_open = 0.0, 0.0
for n, tag, text in rows[:-2]:
    t += len(text.split()) / WPS
    if opens(tag): last_open = t
    elif t - last_open > MAX_GAP: bad.append(f'line {n}: {t - last_open:.1f} s since the last open loop (max {MAX_GAP:.0f} s)')
share = sum(opens(tag) for _, tag, _ in rows) / len(rows)
if share < MIN_OPEN: bad.append(f'only {share:.0%} of lines open a loop (min {MIN_OPEN:.0%})')
total = sum(len(x.split()) for _, _, x in rows)
print(f'{len(rows)} lines, {total} words (~{total / WPS:.0f} s), {share:.0%} open a loop')
for b in bad: print(' -', b)
print('PASS' if not bad else 'FAIL'); sys.exit(1 if bad else 0)
