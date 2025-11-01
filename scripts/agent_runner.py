"""Utility helpers for running agent workflows locally."""

from __future__ import annotations

import argparse

AGENTS = {
    "1": "Repo & tooling orchestration",
    "2": "Auth & users",
    "3": "Schema & API contracts",
    "4": "Importers",
    "5": "Parser & normalizer",
    "6": "Templates & export",
    "7": "Editor & flow",
    "8": "Recruiter critic",
    "9": "Mentor planner",
    "10": "LinkedIn formatter",
    "11": "Payments & privacy",
    "12": "QA & review",
}


def main() -> None:
    parser = argparse.ArgumentParser(description="Run a named agent placeholder task")
    parser.add_argument("agent", choices=AGENTS.keys(), help="Agent number to run")
    args = parser.parse_args()
    description = AGENTS[args.agent]
    print(f"Launching Agent {args.agent}: {description}")
    print("Implement the concrete workflow in a future iteration.")


if __name__ == "__main__":
    main()
