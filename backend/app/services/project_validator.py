
import re
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urlsplit


def validate_project(project_path: str):
    """Run the six project-readiness checks on a local directory."""

    path = Path(project_path).expanduser()

    if not path.exists() or not path.is_dir():
        return {
            "status": "FAIL",
            "message": "Project directory does not exist or is invalid",
            "project_path": str(path),
            "checks": {},
            "missing_items": ["Valid project directory"],
            "score": "0/6",
            "percentage": 0
        }

    workflow_dir = path / ".github" / "workflows"

    checks = {
        "README.md": (path / "README.md").is_file(),
        "requirements.txt": (path / "requirements.txt").is_file(),
        "Git repository": (path / ".git").exists(),
        "Tests directory": (path / "tests").is_dir(),
        "Main application": (
            (path / "main.py").is_file()
            or (path / "backend" / "app" / "main.py").is_file()
        ),
        "CI workflow": (
            workflow_dir.is_dir()
            and (
                any(workflow_dir.glob("*.yml"))
                or any(workflow_dir.glob("*.yaml"))
            )
        )
    }

    missing_items = [
        item for item, passed in checks.items() if not passed
    ]

    passed_checks = sum(checks.values())
    total_checks = len(checks)
    percentage = round((passed_checks / total_checks) * 100)

    if passed_checks == total_checks:
        status = "PASS"
        message = "Project is fully ready for pipeline validation"
    elif passed_checks >= 4:
        status = "WARNING"
        message = "Project is partially ready. Some requirements are missing."
    else:
        status = "FAIL"
        message = "Project needs significant improvements."

    return {
        "status": status,
        "project_path": str(path.resolve()),
        "checks": checks,
        "missing_items": missing_items,
        "score": f"{passed_checks}/{total_checks}",
        "percentage": percentage,
        "message": message
    }


def validate_github_repository(repository_url: str):
    """Clone a public GitHub repository temporarily and validate it."""

    if not isinstance(repository_url, str):
        raise ValueError("Enter a valid GitHub repository URL.")

    repository_url = repository_url.strip()

    try:
        parsed = urlsplit(repository_url)
    except ValueError:
        raise ValueError("Enter a valid GitHub repository URL.")

    if (
        parsed.scheme != "https"
        or parsed.hostname != "github.com"
        or parsed.netloc.lower() != "github.com"
        or parsed.query
        or parsed.fragment
    ):
        raise ValueError(
            "Use a public GitHub URL in this format: "
            "https://github.com/owner/repository"
        )

    parts = parsed.path.strip("/").split("/")

    if len(parts) != 2:
        raise ValueError(
            "The URL must point directly to a GitHub repository."
        )

    owner, repository = parts

    if repository.endswith(".git"):
        repository = repository[:-4]

    if (
        not re.fullmatch(r"[A-Za-z0-9-]+", owner)
        or not re.fullmatch(r"[A-Za-z0-9._-]+", repository)
        or repository in {".", ".."}
    ):
        raise ValueError("The GitHub repository URL is invalid.")

    canonical_url = f"https://github.com/{owner}/{repository}"
    clone_url = f"{canonical_url}.git"

    with tempfile.TemporaryDirectory(prefix="pipeline_pilot_") as temp_dir:
        clone_path = Path(temp_dir) / "repository"

        try:
            result = subprocess.run(
                [
                    "git",
                    "clone",
                    "--depth",
                    "1",
                    clone_url,
                    str(clone_path)
                ],
                capture_output=True,
                text=True,
                timeout=90,
                check=False
            )
        except subprocess.TimeoutExpired:
            raise
        except FileNotFoundError:
            raise

        if result.returncode != 0:
            raise RuntimeError(
                "Unable to clone the repository. Check that the URL is "
                "correct and the repository is public."
            )

        report = validate_project(str(clone_path))

        # Do not store the temporary clone directory in validation history.
        report["project_path"] = canonical_url
        report["project_url"] = canonical_url
        report["repository_name"] = f"{owner}/{repository}"

        return report
