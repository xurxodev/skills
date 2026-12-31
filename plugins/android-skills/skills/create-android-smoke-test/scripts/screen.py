#!/usr/bin/env python3
"""Check what is on screen and save the evidence. To act, use `android input`.

  screen.py <step> read                  print the screen, one element per line
  screen.py <step> wait <query> [secs]   poll until it is on screen, fail on timeout
  screen.py <step> absent <query> [secs] fail if it shows up during that time

<query> is a text or `id=<resource id>`. Both match like `android input` selectors:
case-insensitive, anywhere in the value.

Needs RUN (the run folder). Optional: DEV (emulator-5554). Everything is appended to
$RUN/<step>.log. A command that fails exits with status 1. Needs `android` 1.1 or later.
"""
import json
import os
import subprocess
import sys
import time

# ---------------------------------------------------------------------------
# Settings
# ---------------------------------------------------------------------------

DEVICE = os.environ.get("DEV", "emulator-5554")

WAIT_SECONDS = 20
ABSENT_SECONDS = 5
LAYOUT_TIMEOUT_SECONDS = 30  # one `android layout` call, which can hang
LAYOUT_ATTEMPTS = 3  # it prints nothing readable during animations

# ---------------------------------------------------------------------------
# Commands
# ---------------------------------------------------------------------------


def read(step):
    screen = describe(read_screen())
    if not screen:
        fail(step, "read: screen unreadable")
    record(step, "read\n" + screen)
    print(screen)


def wait(step, query, seconds=WAIT_SECONDS):
    end = time.time() + float(seconds)
    while True:
        screen = read_screen()
        found = matches(screen, query)
        if found:
            record(step, f"wait {query!r}: found\n{describe(found)}")
            return
        if time.time() > end:
            fail(step, f"wait {query!r}: not found in {float(seconds):g} s\n{describe(screen)}")
        time.sleep(1)


def absent(step, query, seconds=ABSENT_SECONDS):
    end = time.time() + float(seconds)
    reads = 0
    while not reads or time.time() < end:
        screen = read_screen()
        if not shows_app_text(screen):
            fail(step, f"absent {query!r}: screen unreadable, absence not proven")
        if matches(screen, query):
            fail(step, f"absent {query!r}: it is on screen\n{describe(screen)}")
        reads += 1
    record(step, f"absent {query!r}: ok after {reads} reads\n{describe(screen)}")


COMMANDS = {"read": read, "wait": wait, "absent": absent}

# ---------------------------------------------------------------------------
# Details
# ---------------------------------------------------------------------------


def read_screen():
    """The elements of every window, or [] if the layout can't be read."""
    command = ["android", "layout", "--flat", f"--device={DEVICE}"]
    for _ in range(LAYOUT_ATTEMPTS):
        try:
            output = subprocess.run(command, capture_output=True, text=True, timeout=LAYOUT_TIMEOUT_SECONDS).stdout
            windows = json.loads(output[output.index("[{"):])  # the first call may print a notice before it
            return [dict(element, window=window.get("type")) for window in windows for element in window["content"]]
        except (ValueError, KeyError, subprocess.TimeoutExpired):
            time.sleep(1)
    return []


def shows_app_text(elements):
    """False for an empty read, only the status bar, or a format this script doesn't understand."""
    return any(label(element) for element in elements if element["window"] != "SYSTEM")


def matches(elements, query):
    field, wanted = (resource_id, query[3:]) if query.startswith("id=") else (label, query)
    visible = [element for element in elements if not element.get("off-screen")]
    return [element for element in visible if wanted.lower() in field(element).lower()]


def label(element):
    texts = [element.get("text"), element.get("content-desc")]
    return " / ".join(dict.fromkeys(filter(None, texts))).replace("\n", " | ")


def resource_id(element):
    return element.get("resource-id", "").split("/")[-1]


def describe(elements):
    """One line per element that can be read or used: text | id [x,y] flags."""
    lines = []
    for element in elements:
        interactions = element.get("interactions", [])
        if not (label(element) or resource_id(element) or "CLICKABLE" in interactions):
            continue
        flags = (["CLICKABLE"] if "CLICKABLE" in interactions else []) + element.get("state", [])
        line = f"{label(element)[:110]} | {resource_id(element)} {element.get('center')} {' '.join(flags)}"
        lines.append(line.rstrip())
    return "\n".join(lines)


def run_folder():
    return os.environ.get("RUN") or sys.exit("RUN is not set: it is the folder where the evidence goes")


def record(step, text):
    with open(f"{run_folder()}/{step}.log", "a") as log:
        log.write(f"[{time.strftime('%H:%M:%S')}] {text}\n")


def fail(step, message):
    record(step, f"FAIL {message}")
    sys.exit(f"FAIL {message.splitlines()[0]}")


def main(arguments):
    if len(arguments) < 2 or arguments[1] not in COMMANDS:
        sys.exit(__doc__)
    step, command, *rest = arguments
    run_folder()
    COMMANDS[command](step, *rest)


if __name__ == "__main__":
    main(sys.argv[1:])
