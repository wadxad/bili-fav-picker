"""Package only the reviewed source and runtime files."""
from pathlib import Path
import json
import zipfile

root = Path(__file__).resolve().parent
ext = root / 'extension'
version = json.loads((ext / 'manifest.json').read_text('utf8'))['version']
runtime = ['manifest.json', 'settings.html', 'settings.css', 'settings.js',
           'favorite.js', 'matcher.js', *[f'icons/{n}.png' for n in (16,32,48,128)]]
source = ['README.md', 'LICENSE', '.gitignore', 'package.py', 'tests/browser.py',
          'tests/matcher.cjs', *['extension/' + name for name in runtime]]
out = root / 'dist'
out.mkdir(exist_ok=True)
for kind, base, files in [('chrome', ext, runtime), ('source', root, source)]:
    path = out / f'bili-fav-picker-{version}-{kind}.zip'
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as archive:
        for name in files:
            archive.write(base / name, name)
        if kind == 'chrome':
            archive.write(root / 'LICENSE', 'LICENSE')
    with zipfile.ZipFile(path) as archive:
        assert archive.testzip() is None
        print(path.name, len(archive.namelist()))
