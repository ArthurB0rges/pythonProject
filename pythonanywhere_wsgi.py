"""Ponto de entrada WSGI para importar no PythonAnywhere."""

from pathlib import Path
import sys

PROJECT_DIR = Path(__file__).resolve().parent
INSTANCE_DIR = PROJECT_DIR / "instance"
INSTANCE_DIR.mkdir(parents=True, exist_ok=True)
project_path = str(PROJECT_DIR)
if project_path not in sys.path:
    sys.path.insert(0, project_path)

from app import create_app

application = create_app()
