from pathlib import Path
import shutil, subprocess, sys
subprocess.run([sys.executable,'scripts/legal.py'],check=True)
out=Path('dist')
assert not out.is_symlink()
if out.exists():
    for path in out.iterdir():
        if path.is_symlink() or path.is_file(): path.unlink()
        else: shutil.rmtree(path)
for item in Path('scripts/publicar.txt').read_text().splitlines():
    p=Path(item)
    assert p.resolve()==Path.cwd()/p and not p.is_absolute() and '..' not in p.parts
    assert p.is_file() and p.suffix not in ['.map','.bak','.env']
    (out/p).parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(p,out/p)
assert set(Path('.').glob('*.html'))=={p.relative_to(out) for p in out.glob('*.html')}
