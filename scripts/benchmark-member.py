#!/usr/bin/env python3
"""Run with test-member-container.sh's environment, or summarize saved verbose logs."""

import argparse
import collections
import math
import os
from pathlib import Path
import re
import statistics
import subprocess


def measurements(log):
    if not re.search(r"^--- PASS: TestGooseMemberContainer ", log, re.M):
        raise ValueError("missing successful container test")
    values = collections.defaultdict(list)
    for line in log.splitlines():
        _, marker, payload = line.partition("BENCH ")
        if not marker:
            continue
        phase, *fields = payload.split()
        for field in fields:
            key, value = field.split("=")
            values[f"{phase}.{key}"].append(int(value))
    expected = {
        f"{phase}.{key}": 1
        for phase in ("create", "replace")
        for key in ("podman_us", "delivered_us", "authenticated_us", "files_us",
                    "shell_us", "memory_bytes", "cpu_us")
    }
    expected.update({"relay.first_us": 1, "relay.read_us": 20})
    if {key: len(v) for key, v in values.items()} != expected:
        raise ValueError("missing or duplicate metrics, check PRAXIS_MEMBER_BENCH and test builds")
    for phase in ("create", "replace"):
        steps = [values[phase + "." + step + "_us"][0]
                 for step in ("podman", "delivered", "authenticated", "files", "shell")]
        if steps != sorted(steps) or steps[0] <= 0:
            raise ValueError("invalid launch timeline")
    return values


def run():
    result = subprocess.run(
        ["sh", str(Path(__file__).with_name("test-member-container.sh"))],
        env={**os.environ, "PRAXIS_MEMBER_BENCH": "1"},
        text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=120,
    )
    if result.returncode:
        raise SystemExit("container test failed, run test-member-container.sh for diagnostics")
    return result.stdout


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rounds", type=int, default=5)
    parser.add_argument("logs", type=Path, nargs="*")
    args = parser.parse_args()
    if args.rounds < 1:
        parser.error("rounds must be positive")
    logs = ((p.read_text() for p in args.logs) if args.logs else
            (run() for _ in range(args.rounds)))
    total = collections.defaultdict(list)
    for index, log in enumerate(logs, 1):
        for key, samples in measurements(log).items():
            total[key].extend(samples)
            print(index, key, *samples)
    print("Cached image. Cumulative start times from Podman invocation. Shell via podman exec.")
    print("CPU and memory are cgroup usage at shell probe, not host overhead or steady RSS.")
    print("Relay first read includes Node tunnel launch. Warm reads are sequential.")
    print("metric unit n min median p95(nearest-rank,n>=20) max")
    for key, samples in total.items():
        scale, unit = (1024**2, "MiB") if key.endswith("_bytes") else (1000, "ms")
        data = sorted(x / scale for x in samples)
        n = len(data)
        p95 = f"{data[math.ceil(n * .95)-1]:.3f}" if n >= 20 else "-"
        print(key.rsplit("_", 1)[0], unit, n, f"{data[0]:.3f}",
              f"{statistics.median(data):.3f}", p95, f"{data[-1]:.3f}")


if __name__ == "__main__":
    main()
