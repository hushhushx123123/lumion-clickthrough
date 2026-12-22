#!/usr/bin/env python3
"""Writes the staging version of index.html: same page, title ends in (staging), orange STAGING tag in the corner.
Usage: python3 tools/make-staging-index.py /home/user/staging/index.html
Everything else (live/*.js, tags.js) is published to staging as it is."""
import re, sys
out = sys.argv[1] if len(sys.argv) > 1 else '/home/user/staging/index.html'
s = open('index.html').read()
s = re.sub(r'<title>([^<]*)</title>', lambda m: '<title>' + m.group(1) + ' (staging)</title>', s, 1)
tag = '<div style="position:fixed;left:8px;bottom:8px;z-index:99999;background:#f5a623;color:#1b1b1b;font:700 12px/1 system-ui;padding:6px 9px;border-radius:4px;pointer-events:none">STAGING</div>'
head, sep, tail = s.rpartition('</body>')  # the page's own tag, not one inside a screen's HTML string
s = head + tag + sep + tail
open(out, 'w').write(s)
print('wrote', out)
