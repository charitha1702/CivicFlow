"""Fixed lists of allowed values (roles, categories, statuses)."""
from enum import Enum


class Role(str, Enum):
    citizen = "citizen"
    admin = "admin"
    worker = "worker"


class Category(str, Enum):
    road_damage = "road_damage"
    pothole = "pothole"
    streetlight = "streetlight"
    drainage = "drainage"
    bus_stop = "bus_stop"
    other = "other"


class ComplaintStatus(str, Enum):
    pending = "pending"        # just submitted by citizen
    verified = "verified"      # admin confirmed it is real
    rejected = "rejected"      # admin rejected it
    assigned = "assigned"      # admin gave it to a worker
    in_progress = "in_progress"  # worker started the work
    resolved = "resolved"      # worker finished the work
