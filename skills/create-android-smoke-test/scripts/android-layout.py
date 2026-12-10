"""Print the on-screen elements from `android layout` JSON (stdin): text | resourceId [x,y] OFF.
Prints nothing when the layout cannot be read (animations, WebViews): poll again."""
import json
import sys

try:
    elements = json.load(sys.stdin)
except Exception:
    sys.exit(0)
for e in elements:
    text = (e.get("text") or e.get("contentDesc") or "").replace("\n", " | ")
    if text:
        rid = e.get("resourceId", "").split("/")[-1]
        state = ",".join(e.get("state") or []) if isinstance(e.get("state"), list) else (e.get("state") or "")
        print(text[:110], "|", rid, e.get("center"), state, "OFF" if e.get("off-screen") else "")
