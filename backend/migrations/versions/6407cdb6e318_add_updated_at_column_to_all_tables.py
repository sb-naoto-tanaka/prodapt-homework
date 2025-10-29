"""Add updated_at column to all tables

Revision ID: 6407cdb6e318
Revises: 0929e53f0265
Create Date: 2025-10-30 02:04:44.115219

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

# Constants
DEFAULT_TIMESTAMP = "now()"

# revision identifiers, used by Alembic.
revision: str = "6407cdb6e318"
down_revision: Union[str, Sequence[str], None] = "0929e53f0265"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # Add updated_at column to appointments table
    op.add_column(
        "appointments",
        sa.Column(
            "updated_at",
            sa.DateTime(),
            server_default=sa.text(DEFAULT_TIMESTAMP),
            nullable=True,
        ),
    )

    # Add updated_at column to availability_slots table
    op.add_column(
        "availability_slots",
        sa.Column(
            "updated_at",
            sa.DateTime(),
            server_default=sa.text(DEFAULT_TIMESTAMP),
            nullable=True,
        ),
    )

    # Add updated_at column to blocked_periods table
    op.add_column(
        "blocked_periods",
        sa.Column(
            "updated_at",
            sa.DateTime(),
            server_default=sa.text(DEFAULT_TIMESTAMP),
            nullable=True,
        ),
    )


def downgrade() -> None:
    """Downgrade schema."""
    # Remove updated_at column from all tables
    op.drop_column("blocked_periods", "updated_at")
    op.drop_column("availability_slots", "updated_at")
    op.drop_column("appointments", "updated_at")
