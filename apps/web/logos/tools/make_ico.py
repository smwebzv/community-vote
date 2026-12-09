"""Pack PNG favicons into one .ico (PNG-compressed entries, Windows Vista+ and all browsers)."""
import struct
import sys
from pathlib import Path

out, *pngs = sys.argv[1:]
images = []
for p in pngs:
    data = Path(p).read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n", p
    width, height = struct.unpack(">II", data[16:24])
    images.append((width, height, data))

header = struct.pack("<HHH", 0, 1, len(images))
offset = 6 + 16 * len(images)
entries = b""
for width, height, data in images:
    entries += struct.pack(
        "<BBBBHHII",
        width % 256, height % 256, 0, 0, 1, 32, len(data), offset,
    )
    offset += len(data)
Path(out).write_bytes(header + entries + b"".join(d for _, _, d in images))
print(out, [f"{w}x{h}" for w, h, _ in images])
