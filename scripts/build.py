from pathlib import Path
import shutil

root = Path(__file__).resolve().parent.parent
dist = root / 'dist'
if dist.exists():
    shutil.rmtree(dist)
dist.mkdir()
shutil.copy2(root / 'index.html', dist / 'index.html')
shutil.copytree(root / 'src', dist / 'src')
shutil.copytree(root / 'public', dist, dirs_exist_ok=True)
print(f"Built {sum(p.is_file() for p in dist.rglob('*'))} static files")
