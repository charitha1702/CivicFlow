"""Pydantic schemas: describe the data going IN and OUT of the API."""
from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from constants import Role


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------- Users / Auth ----------
class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100, examples=["Ravi Kumar"])
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=150, examples=["ravi@example.com"])
    password: str = Field(min_length=6, max_length=72, examples=["secret123"])
    role: Role = Role.citizen
    signup_key: Optional[str] = Field(default=None, description="Required only for admin/worker accounts")

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, value: str) -> str:
        if len(value) < 12:
            raise ValueError("Password must contain at least 12 characters.")
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password must be no more than 72 UTF-8 bytes.")
        if not any(char.isupper() for char in value):
            raise ValueError("Password must include an uppercase letter.")
        if not any(char.islower() for char in value):
            raise ValueError("Password must include a lowercase letter.")
        if not any(char.isdigit() for char in value):
            raise ValueError("Password must include a number.")
        if not any(not char.isalnum() for char in value):
            raise ValueError("Password must include a special character.")
        return value


class UserOut(ORMModel):
    id: int
    full_name: str
    email: str
    role: str
    created_at: datetime


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    email: Optional[str] = Field(default=None, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=150)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Complaints ----------
class ComplaintMapOut(ORMModel):
    """Small version used for the map (no personal data)."""
    id: int
    title: str
    category: str
    status: str
    latitude: float
    longitude: float
    image_url: Optional[str] = None


class ComplaintOut(ORMModel):
    id: int
    title: str
    description: str
    category: str
    latitude: float
    longitude: float
    address: Optional[str] = None
    image_url: Optional[str] = None
    status: str
    rejection_reason: Optional[str] = None
    citizen_id: int
    citizen_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class HistoryOut(ORMModel):
    id: int
    old_status: Optional[str] = None
    new_status: str
    note: Optional[str] = None
    changed_by_id: int
    changed_by_name: Optional[str] = None
    changed_at: datetime


class AssignmentBrief(ORMModel):
    id: int
    worker_id: int
    worker_name: Optional[str] = None
    status: str
    notes: Optional[str] = None
    assigned_at: datetime
    updated_at: datetime


class AssignmentOut(AssignmentBrief):
    complaint_id: int
    complaint: ComplaintOut


class ComplaintDetailOut(ComplaintOut):
    history: List[HistoryOut] = []
    assignment: Optional[AssignmentBrief] = None


# ---------- Admin / Maintenance ----------
class VerifyRequest(BaseModel):
    note: Optional[str] = Field(default=None, max_length=500)


class RejectRequest(BaseModel):
    reason: str = Field(min_length=3, max_length=500, examples=["Duplicate complaint"])


class AssignRequest(BaseModel):
    complaint_id: int
    worker_id: int
    notes: Optional[str] = Field(default=None, max_length=500)


class TaskStatusUpdate(BaseModel):
    status: Literal["in_progress", "completed"]
    note: Optional[str] = Field(default=None, max_length=500)
