#!/usr/bin/env python3
"""Generate pinned, reviewed English assessment targets for NativeBeats.

The browser scorer cannot convert arbitrary text into phonemes. This script
delegates target creation to the exact pinned Pronunciada upstream frontend.
It writes generated JSON only; it does not handle or upload learner audio.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

UPSTREAM_REVISION = "8f449b5eac5546f29ae0bfd5462209bdc1b7a4e0"


def run(command: list[str], cwd: Path) -> str:
    completed = subprocess.run(
        command,
        cwd=cwd,
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    return completed.stdout


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--upstream-dir", required=True, type=Path)
    parser.add_argument(
        "--prompts",
        type=Path,
        default=Path("pronunciation-targets/prompts.en.txt"),
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("pronunciation-targets/en.json"),
    )
    args = parser.parse_args()

    upstream = args.upstream_dir.resolve()
    generator = upstream / "scripts" / "make_targets.py"
    if not (upstream / ".git").exists() or not generator.is_file():
        parser.error("--upstream-dir must be a Git checkout of moglearn/pronunciada")

    revision = run(["git", "rev-parse", "HEAD"], upstream).strip()
    if revision != UPSTREAM_REVISION:
        parser.error(
            "Unexpected Pronunciada revision " + revision +
            "; expected pinned revision " + UPSTREAM_REVISION
        )

    prompts = args.prompts.resolve()
    if not prompts.is_file():
        parser.error("Prompt file not found: " + str(prompts))
    lines = [
        line.strip()
        for line in prompts.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    if not lines:
        parser.error("The prompt file contains no phrases.")

    args.output.parent.mkdir(parents=True, exist_ok=True)

    # Upstream make_targets.py calls phones_for() and adds the current required
    # uncertain and oov flags. Do not replace it with a hand-written G2P map.
    generated = run(
        [sys.executable, str(generator), "en", str(prompts)],
        upstream,
    )
    payload = json.loads(generated)
    if not isinstance(payload, list) or len(payload) != len(lines):
        raise ValueError("Upstream target generator returned an unexpected prompt list.")

    for index, item in enumerate(payload):
        target = item.get("target") if isinstance(item, dict) else None
        if not isinstance(target, dict) or not isinstance(target.get("words"), list) or not target["words"]:
            raise ValueError("Generated target " + str(index + 1) + " is missing its words.")
        for word in target["words"]:
            if not isinstance(word.get("uncertain"), bool) or not isinstance(word.get("oov"), bool):
                raise ValueError("A generated word is missing upstream uncertain/oov flags.")
            if not isinstance(word.get("char_span"), list) or len(word["char_span"]) != 2:
                raise ValueError("A generated word is missing its character span.")
            if not isinstance(word.get("syllables"), list) or not word["syllables"]:
                raise ValueError("A generated word is missing syllables.")
            for syllable in word["syllables"]:
                if not isinstance(syllable.get("phones"), list) or not syllable["phones"]:
                    raise ValueError("A generated syllable is missing expected phones.")

    args.output.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print("Generated", len(payload), "review-ready English targets at", args.output)
    print("Review all words, phonemes, stress marks, and punctuation before shipping.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
