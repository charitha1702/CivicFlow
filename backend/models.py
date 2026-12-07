"""Database tables (one Python class = one table)."""
from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from database import Base


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="citizen")
    created_at = Column(DateTime, default=utcnow)

    complaints = relationship("Complaint", back_populates="citizen", foreign_keys="Complaint.citizen_id")


class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(30), nullable=False, index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    address = Column(String(250), nullable=True)
    image_filename = Column(String(100), nullable=True)
    status = Column(String(20), nullable=False, default="pending", index=True)
    rejection_reason = Column(Text, nullable=True)
    citizen_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow)

    citizen = relationship("User", back_populates="complaints", foreign_keys=[citizen_id])
    history = relationship(
        "StatusHistory", back_populates="complaint", order_by="StatusHistory.id",
        cascade="all, delete-orphan",
    )
    assignment = relationship(
        "MaintenanceAssignment", back_populates="complaint", uselist=False,
        cascade="all, delete-orphan",
    )

    @property
    def image_url(self):
        return f"/uploads/{self.image_filename}" if self.image_filename else None

    @property
    def citizen_name(self):
        return self.citizen.full_name if self.citizen else None


class MaintenanceAssignment(Base):
    __tablename__ = "maintenance_assignments"

    id = Column(Integer, primary_key=True, index=True)  # this is the "task_id"
    complaint_id = Column(Integer, ForeignKey("complaints.id"), unique=True, nullable=False)
    worker_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    assigned_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String(20), nullable=False, default="assigned")
    notes = Column(Text, nullable=True)
    assigned_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow)

    complaint = relationship("Complaint", back_populates="assignment")
    worker = relationship("User", foreign_keys=[worker_id])

    @property
    def worker_name(self):
        return self.worker.full_name if self.worker else None


class StatusHistory(Base):
    __tablename__ = "status_history"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False, index=True)
    old_status = Column(String(20), nullable=True)
    new_status = Column(String(20), nullable=False)
    note = Column(Text, nullable=True)
    changed_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    changed_at = Column(DateTime, default=utcnow)

    complaint = relationship("Complaint", back_populates="history")
    changed_by = relationship("User", foreign_keys=[changed_by_id])

    @property
    def changed_by_name(self):
        return self.changed_by.full_name if self.changed_by else None
