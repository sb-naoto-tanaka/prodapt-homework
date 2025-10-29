import importlib
import sys
from logging.config import fileConfig
from pathlib import Path

from alembic import context
from dotenv import load_dotenv
from sqlalchemy import engine_from_config, pool

# .env ファイルを app 配下から読み込み
project_root = Path(__file__).resolve().parent.parent
load_dotenv(project_root / "app" / ".env")

# Alembic Config object
config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# importing base, db_url
sys.path.append(str(project_root / "app"))

from app.lib.database import Base, get_database_url  # noqa: E402

target_metadata = Base.metadata


def get_sync_database_url() -> str:
    """Alembic用に同期ドライバーのURLを取得"""
    url = get_database_url()
    # asyncpg -> psycopg2 に変換
    if "+asyncpg" in url:
        return url.replace("+asyncpg", "")
    elif "postgresql://" in url:
        return url  # すでに同期版
    else:
        return url


# import all models
models_path = project_root / "app" / "models"
if models_path.exists():
    for file in models_path.iterdir():
        if file.suffix == ".py" and file.name != "__init__.py":
            module_name = f"app.models.{file.stem}"
            importlib.import_module(module_name)


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well.  By skipping the Engine creation
    we don't even need a DBAPI to be available.

    Calls to context.execute() here emit the given string to the
    script output.

    """
    url = get_sync_database_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode.

    In this scenario we need to create an Engine
    and associate a connection with the context.

    """
    # Alembic用に同期URLを使用
    sync_url = get_sync_database_url()

    connectable = engine_from_config(
        {"sqlalchemy.url": sync_url},
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
