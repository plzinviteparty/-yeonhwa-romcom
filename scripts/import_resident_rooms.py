"""Import the exact recovered Library room asset ZIP; development branch only via CI."""
from pathlib import Path
from zipfile import ZipFile
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "yeonhwa_room_assets.zip"
ARCHIVE_SHA = "05f3812d83106fac65dd464ba7e0e9e615c3f2d6aa90e29ad32bd5e9197e4b34"
NPCS = "ijun doyun siwoo taeo jihan hana yuri serin jian jaehee".split()
SLOTS = "morning day afternoon evening".split()
EXPECTED = {f"assets/{npc}-home-{slot}.webp" for npc in NPCS for slot in SLOTS}
MANIFEST = ROOT / "data/resident-room-assets-manifest.json"

def digest(data):
    return hashlib.sha256(data).hexdigest()

def main():
    if not ARCHIVE.exists():
        print("No room asset archive to import.")
        return
    if digest(ARCHIVE.read_bytes()) != ARCHIVE_SHA:
        raise ValueError("Archive SHA256 differs from the verified recovered asset ZIP")
    with ZipFile(ARCHIVE) as z:
        if len(z.namelist()) != 41 or set(z.namelist()) != EXPECTED | {"manifest.json"}:
            raise ValueError("Expected exactly 40 resident WebPs and manifest.json")
        manifest_bytes = z.read("manifest.json")
        manifest = json.loads(manifest_bytes)
        rows = manifest["files"]
        if manifest["count"] != 40 or len(rows) != 40 or {r["file"] for r in rows} != EXPECTED:
            raise ValueError("Unexpected room manifest")
        payloads = {}
        for row in rows:
            name = row["file"]
            data = z.read(name)
            if digest(data) != row["webp_sha256"] or len(data) != row["bytes"]:
                raise ValueError(f"Checksum mismatch: {name}")
            if data[:4] != b"RIFF" or data[8:12] != b"WEBP" or (row["width"], row["height"]) != (936, 1664):
                raise ValueError(f"Invalid WebP metadata: {name}")
            target = ROOT / name
            if target.exists() and target.read_bytes() != data:
                raise ValueError(f"Refusing to replace an existing different asset: {name}")
            payloads[name] = data
        for name, data in payloads.items():
            (ROOT / name).write_bytes(data)
        MANIFEST.write_bytes(manifest_bytes)
    ARCHIVE.unlink()
    print("Imported all 40 original-derived room assets; existing night assets unchanged.")

if __name__ == "__main__":
    main()
