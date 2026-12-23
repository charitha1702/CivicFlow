"""Citizen complaint APIs (+ public map list)."""
import uuid
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from config import UPLOAD_DIR
from constants import Category, ComplaintStatus, Role
from database import get_db
from models import Complaint, StatusHistory, User
from schemas import ComplaintDetailOut, ComplaintMapOut, ComplaintOut
from security import get_current_user, require_roles
from services import get_complaint_or_404

router = APIRouter(prefix="/complaints", tags=["Complaints"])

ALLOWED_TYPES = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB


def _looks_like_image(data: bytes) -> bool:
    """Checks the first bytes of the file, not just the name the user sent."""
    return (
        data.startswith(b"\xff\xd8\xff")                       # JPEG
        or data.startswith(b"\x89PNG\r\n\x1a\n")                # PNG
        or (data[:4] == b"RIFF" and data[8:12] == b"WEBP")      # WEBP
    )


def save_image(image: UploadFile) -> str:
    if image.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Only JPG, PNG or WEBP images are allowed.")
    data = image.file.read(MAX_IMAGE_BYTES + 1)
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Image is too large (maximum 5 MB).")
    if not _looks_like_image(data):
        raise HTTPException(status_code=400, detail="The uploaded file is not a valid image.")
    filename = f"{uuid.uuid4().hex}{ALLOWED_TYPES[image.content_type]}"
    (UPLOAD_DIR / filename).write_bytes(data)
    return filename


@router.post("/", response_model=ComplaintDetailOut, status_code=201)
def create_complaint(
    title: str = Form(..., min_length=3, max_length=150),
    description: str = Form(..., min_length=5, max_length=2000),
    category: Category = Form(...),
    latitude: float = Form(..., ge=-90, le=90),
    longitude: float = Form(..., ge=-180, le=180),
    address: Optional[str] = Form(None, max_length=250),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(Role.citizen)),
):
    """Citizen submits a complaint. Send as multipart/form-data (because of the image)."""
        # Validate cleaned text fields
    title = title.strip()
    description = description.strip()

    if len(title) < 3:
        raise HTTPException(
            status_code=400,
            detail="Title must contain at least 3 characters."
        )

    if len(description) < 5:
        raise HTTPException(
            status_code=400,
            detail="Description must contain at least 5 characters."
        )

    filename = save_image(image) if image is not None and image.filename else None

    complaint = Complaint(
        title=title.strip(),
        description=description.strip(),
        category=category.value,
        latitude=latitude,
        longitude=longitude,
        address=address.strip() if address and address.strip() else None,
        image_filename=filename,
        status=ComplaintStatus.pending.value,
        citizen_id=user.id,
    )
    db.add(complaint)
    db.flush()  # gives the complaint its id
    db.add(StatusHistory(
        complaint_id=complaint.id,
        old_status=None,
        new_status=ComplaintStatus.pending.value,
        note="Complaint submitted",
        changed_by_id=user.id,
    ))
    db.commit()
    db.refresh(complaint)
    return complaint


@router.get("/", response_model=List[ComplaintMapOut])
def list_complaints(
    status: Optional[ComplaintStatus] = None,
    category: Optional[Category] = None,
    db: Session = Depends(get_db),
):
    """PUBLIC list for the interactive map (no login). Rejected complaints are hidden."""
    query = db.query(Complaint).filter(Complaint.status != ComplaintStatus.rejected.value)
    if status:
        query = query.filter(Complaint.status == status.value)
    if category:
        query = query.filter(Complaint.category == category.value)
    return query.order_by(Complaint.id.desc()).all()


@router.get("/my", response_model=List[ComplaintOut])
def my_complaints(
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(Role.citizen)),
):
    """Complaints submitted by the logged-in citizen."""
    return (
        db.query(Complaint)
        .filter(Complaint.citizen_id == user.id)
        .order_by(Complaint.id.desc())
        .all()
    )


@router.get("/{complaint_id}", response_model=ComplaintDetailOut)
def get_complaint(
    complaint_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Full details + status history. Citizens see only their own; workers only assigned ones."""
    complaint = get_complaint_or_404(db, complaint_id)

    if user.role == Role.citizen.value and complaint.citizen_id != user.id:
        raise HTTPException(status_code=403, detail="You can only view your own complaints.")
    if user.role == Role.worker.value:
        if complaint.assignment is None or complaint.assignment.worker_id != user.id:
            raise HTTPException(status_code=403, detail="This complaint is not assigned to you.")
    return complaint
