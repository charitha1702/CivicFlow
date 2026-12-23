
"""Maintenance worker APIs."""
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from constants import ComplaintStatus, Role
from database import get_db
from models import MaintenanceAssignment, User, utcnow
from schemas import AssignmentOut, TaskStatusUpdate
from security import require_roles
from services import change_status

router = APIRouter(prefix="/maintenance", tags=["Maintenance"])

# Task status -> which statuses it may move to
ALLOWED_MOVES = {
    "assigned": ["in_progress"],
    "in_progress": ["completed"],
}

# Task status -> matching complaint status
COMPLAINT_STATUS_FOR = {
    "in_progress": ComplaintStatus.in_progress.value,
    "completed": ComplaintStatus.resolved.value,
}

VALID_TASK_STATUSES = {"assigned", "in_progress", "completed"}


@router.get("/tasks", response_model=List[AssignmentOut])
def my_tasks(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    worker: User = Depends(require_roles(Role.worker)),
):
    """Tasks assigned to the logged-in worker. Optional filter: ?status=assigned"""

    if status and status not in VALID_TASK_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid task status filter."
        )

    query = db.query(MaintenanceAssignment).filter(
        MaintenanceAssignment.worker_id == worker.id
    )

    if status:
        query = query.filter(MaintenanceAssignment.status == status)

    return query.order_by(MaintenanceAssignment.id.desc()).all()


@router.patch("/tasks/{task_id}/status", response_model=AssignmentOut)
def update_task_status(
    task_id: int,
    data: TaskStatusUpdate,
    db: Session = Depends(get_db),
    worker: User = Depends(require_roles(Role.worker)),
):
    """Worker moves a task: assigned -> in_progress -> completed."""

    task = db.get(MaintenanceAssignment, task_id)

    if task is None or task.worker_id != worker.id:
        raise HTTPException(
            status_code=404,
            detail="Task not found."
        )

    if data.status not in ALLOWED_MOVES.get(task.status, []):
        raise HTTPException(
            status_code=400,
            detail=f"Cannot change task from '{task.status}' to '{data.status}'.",
        )

    note = (
        data.note.strip()
        if data.note and data.note.strip()
        else f"Task marked {data.status}"
    )

    task.status = data.status
    task.updated_at = utcnow()

    change_status(
        db,
        task.complaint,
        COMPLAINT_STATUS_FOR[data.status],
        worker.id,
        note
    )

    db.commit()
    db.refresh(task)

    return task
