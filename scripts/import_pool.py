"""Rebuild the frozen Element 2 data from the verified public release."""
import hashlib
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

source = Path(sys.argv[1])
digest = hashlib.sha256(source.read_bytes()).hexdigest()
if digest != 'c3bb9ebf46730a9812ae854d12a93f07b7a38f521441e51c451e917ccb9e3a54':
    raise ValueError("Unexpected release. Review errata before updating the pin.")
root = Path(__file__).resolve().parents[1]
archive = zipfile.ZipFile(source)
doc = ET.fromstring(archive.read('word/document.xml'))
lines = [''.join(t.text or '' for t in p.findall('.//{*}t')).strip()
         for p in doc.findall('.//{*}p')]
lines = list(filter(bool, lines))
items = []
for i, line in enumerate(lines):
    match = re.match(r'^(T\d[A-Z]\d\d) \(([ABCD])\)(.*)', line)
    if not match:
        continue
    code, key, reference = match.groups()
    options = lines[i+2:i+6]
    if [o[:2] for o in options] != ['A.', 'B.', 'C.', 'D.'] or lines[i+6] != '~~':
        raise ValueError(code)
    question = lines[i+1]
    figure = re.search(r'figure (T-\d)', question, re.I)
    items.append(dict(id=code, group=code[:3], key=key, reference=reference.strip(),
                      prompt=question, options=[o[2:].strip() for o in options],
                      figure=figure[1] if figure else None))
groups = sorted({q['group'] for q in items})
if len(items) != 409 or len({q['id'] for q in items}) != 409 or len(groups) != 35:
    raise ValueError("Unexpected pool size")
figures = {}
for i in range(1, 4):
    name = f'T-{i}'
    figures[name] = f'/figures/{name}.jpeg'
    dest = root / 'public' / figures[name][1:]
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(archive.read(f'word/media/image{i}.jpeg'))
pool = dict(jurisdiction='US', element=2, revision='NCVEC-E2-2026-02-19',
            source='https://ncvec.org/downloads/2026-2030%20Technician%20Pool%20and%20Syllabus%20Public%20Release%20Feb%2019%202026.docx',
            sha256=digest, effective='2026-07-01', expires='2030-06-30',
            passScore=26, examSize=35, withdrawn=[], groups=groups, figures=figures, items=items)
(root / 'src/content/e2-2026.json').write_text(
    json.dumps(pool, ensure_ascii=False, indent=2)+'\n', encoding='utf8', newline='\n')
