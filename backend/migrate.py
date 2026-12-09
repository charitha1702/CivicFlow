"""Apply schema migrations, preserving databases created by the older app startup."""
from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import inspect

from database import Base, engine
import models  # noqa: F401 — import registers mapped tables


def main() -> None:
    config = Config(str(Path(__file__).with_name("alembic.ini")))
    inspector = inspect(engine)
    tables = set(inspector.get_table_names())
    expected_tables = set(Base.metadata.tables)

    if "alembic_version" not in tables and tables:
        if not expected_tables.issubset(tables):
            missing = ", ".join(sorted(expected_tables - tables))
            raise RuntimeError(
                "Found a partial unversioned database. Back it up and reconcile "
                f"its schema before migration. Missing tables: {missing}"
            )
        for table_name, table in Base.metadata.tables.items():
            actual_columns = {column["name"] for column in inspector.get_columns(table_name)}
            expected_columns = {column.name for column in table.columns}
            if not expected_columns.issubset(actual_columns):
                raise RuntimeError(
                    f"Unversioned table {table_name} does not match the known legacy schema."
                )
        command.stamp(config, "head")
        print("Stamped the existing CivicFlow schema at the initial migration.")
    else:
        command.upgrade(config, "head")
        print("Database migrations are up to date.")


if __name__ == "__main__":
    main()
