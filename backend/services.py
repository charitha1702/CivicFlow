
"""Small helper functions shared by several routers."""

from typing import Optional

from fastapi import HTTPException
from sqlalchemy.orm import Session

from models import Complaint, StatusHistory, utcnow


def get_complaint_or_404(db: Session, complaint_id: int) -> Complaint:
    complaint = db.get(Complaint, complaint_id)

    if complaint is None:
        raise HTTPException(
            status_code=404,
            detail="Complaint not found."
        )

    return complaint


def change_status(
    db: Session,
    complaint: Complaint,
    new_status: str,
    user_id: int,
    note: Optional[str] = None,
) -> None:
    """
    Changes the complaint status and writes a row in the status history.
    The caller must call db.commit() afterwards.
    """
    db.add(
        StatusHistory(
            complaint_id=complaint.id,
            old_status=complaint.status,
            new_status=new_status,
            note=note,
            changed_by_id=user_id,
        )
    )

    complaint.status = new_status
    complaint.updated_at = utcnow()
