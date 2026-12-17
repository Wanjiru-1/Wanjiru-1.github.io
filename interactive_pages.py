"""Publish custom pages alongside MkDocs project evidence and notebooks."""
from pathlib import Path
from shutil import copyfile


def on_post_build(config, **kwargs):
    root = Path(__file__).parent / "interactive"
    for page in root.rglob("*.html"):
        target = Path(config["site_dir"]) / page.relative_to(root)
        target.parent.mkdir(parents=True, exist_ok=True)
        copyfile(page, target)
