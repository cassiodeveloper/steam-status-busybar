"""Validate local catalog copy with an explicitly provided official catalog checkout."""

import json
import sys
from pathlib import Path

import yaml

catalog = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(catalog))
from tools.check_markdown import validate_markdown

root = Path(__file__).resolve().parents[1]
manifest_path = Path(sys.argv[2]) if len(sys.argv) > 2 else root / 'catalog/manifest.yml.template'
manifest = yaml.safe_load(manifest_path.read_text(encoding='utf-8'))
description = (root / manifest['description'][1:]).read_text(encoding='utf-8')
assert 50 <= len(description) <= 4000, 'Catalog description length'
assert 10 <= len(manifest['changelog']) <= 4000, 'Changelog length'
for name, text in [('description', description), ('changelog', manifest['changelog'])]:
    errors = validate_markdown(text)
    if errors:
        raise SystemExit(name + ': ' + '; '.join(errors))
    print(name + ': official Markdown validator passed')
print(json.dumps({'description_characters': len(description),
                 'note': 'Manifest/source availability, package and remote CI require separate checks.'}, indent=2))
