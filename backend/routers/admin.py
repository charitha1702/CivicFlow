
"""Admin APIs: view, verify, reject complaints and assign workers."""
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from constants import ComplaintStatus, Role
from database import get_db
from models import Complaint, MaintenanceAssignment, User
from schemas import (
    AssignmentOut,
    AssignRequest,
    ComplaintDetailOut,
    ComplaintOut,
    RejectRequest,
    UserOut,
    VerifyRequest,
)
from security import require_roles
from services import change_status, get_complaint_or_404

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/complaints", response_model=List[ComplaintOut])
def all_complaints(
    status: Optional[ComplaintStatus] = None,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(Role.admin)),
):
    """All complaints. Optional filter: ?status=pending"""
    query = db.query(Complaint)
    if status:
        query = query.filter(Complaint.status == status.value)
    return query.order_by(Complaint.id.desc()).all()


@router.get("/workers", response_model=List[UserOut])
def list_workers(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(Role.admin)),
):
    """All maintenance workers (needed to pick a worker when assigning)."""
    return (
        db.query(User)
        .filter(User.role == Role.worker.value)
        .order_by(User.full_name)
        .all()
    )


@router.patch("/complaints/{complaint_id}/verify", response_model=ComplaintDetailOut)
def verify_complaint(
    complaint_id: int,
    data: Optional[VerifyRequest] = None,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(Role.admin)),
):
    complaint = get_complaint_or_404(db, complaint_id)

    if complaint.status != ComplaintStatus.pending.value:
        raise HTTPException(
            status_code=400,
            detail=f"Only pending complaints can be verified (current: {complaint.status})."
        )

    note = (
        data.note.strip()
        if data and data.note and data.note.strip()
        else "Complaint verified by admin"
    )

    change_status(
        db, complaint, ComplaintStatus.verified.value, admin.id, note
    )
    db.commit()
    db.refresh(complaint)
    return complaint


@router.patch("/complaints/{complaint_id}/reject", response_model=ComplaintDetailOut)
def reject_complaint(
    complaint_id: int,
    data: RejectRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(Role.admin)),
):
    complaint = get_complaint_or_404(db, complaint_id)

    if complaint.status != ComplaintStatus.pending.value:
        raise HTTPException(
            status_code=400,
            detail=f"Only pending complaints can be rejected (current: {complaint.status})."
        )

    reason = data.reason.strip()

    if not reason:
        raise HTTPException(
            status_code=400,
            detail="Rejection reason cannot be empty."
        )

    complaint.rejection_reason = reason

    change_status(
        db, complaint, ComplaintStatus.rejected.value, admin.id, reason
    )

    db.commit()
    db.refresh(complaint)
    return complaint


@router.post("/maintenance/assign", response_model=AssignmentOut, status_code=201)
def assign_worker(
    data: AssignRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(Role.admin)),
):
    complaint = get_complaint_or_404(db, data.complaint_id)

    if complaint.status != ComplaintStatus.verified.value:
        raise HTTPException(
            status_code=400,
            detail=f"Only verified complaints can be assigned (current: {complaint.status})."
        )

    worker = db.get(User, data.worker_id)

    if worker is None or worker.role != Role.worker.value:
        raise HTTPException(
            status_code=404,
            detail="Maintenance worker not found."
        )

    assignment = MaintenanceAssignment(
        complaint_id=complaint.id,
        worker_id=worker.id,
        assigned_by_id=admin.id,
        status="assigned",
        notes=data.notes,
    )

    db.add(assignment)

    change_status(
        db,
        complaint,
        ComplaintStatus.assigned.value,
        admin.id,
        f"Assigned to {worker.full_name}"
    )

    db.commit()
    db.refresh(assignment)
    return assignment
