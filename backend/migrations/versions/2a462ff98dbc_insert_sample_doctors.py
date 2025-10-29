"""Insert sample doctors

Revision ID: 2a462ff98dbc
Revises: 3de92540bf7d
Create Date: 2025-10-29 20:09:51.790044

"""

import datetime
from typing import Sequence, Union

import bcrypt
import pytz
import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "2a462ff98dbc"
down_revision: Union[str, Sequence[str], None] = "3de92540bf7d"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # JST timezone
    jst = pytz.timezone("Asia/Tokyo")
    # datetime is the module; use datetime.datetime.now to get current time
    now = datetime.datetime.now(jst)

    # パスワードハッシュ化（"password123"をハッシュ化）
    password_hash = bcrypt.hashpw(
        "password123".encode("utf-8"), bcrypt.gensalt()
    ).decode("utf-8")

    # サンプル医師データを挿入
    conn = op.get_bind()
    conn.execute(
        sa.text("""
        INSERT INTO doctors (name, email, password_hash, created_at, updated_at)
        VALUES 
        (:name1, :email1, :password_hash, :created_at, :updated_at),
        (:name2, :email2, :password_hash, :created_at, :updated_at)
        """),
        {
            "name1": "Dr. John Smith",
            "email1": "john.smith@example.com",
            "name2": "Dr. Alice Johnson",
            "email2": "alice.johnson@example.com",
            "password_hash": password_hash,
            "created_at": now,
            "updated_at": now,
        },
    )


def downgrade() -> None:
    # ダミーデータを削除
    op.execute(
        "DELETE FROM doctors WHERE email IN ('john.smith@example.com', 'alice.johnson@example.com')"
    )
