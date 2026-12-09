"""Automatic end-to-end test of the full demo flow.
Run:  python smoke_test.py      (uses a temporary database, your real data is untouched)
"""
import os
import tempfile

_tmp = tempfile.mkdtemp()
os.environ["SECRET_KEY"] = "smoke-test-signing-key-32-bytes-minimum"
os.environ["SIGNUP_KEY"] = "test-key"
os.environ["APP_ENV"] = "development"
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp}/test.db".replace("\\", "/")
os.environ["UPLOAD_DIR"] = os.path.join(_tmp, "uploads")

from migrate import main as migrate_database  # noqa: E402

migrate_database()

from fastapi.testclient import TestClient  # noqa: E402

from main import app  # noqa: E402


def login(client, email, password):
    r = client.post("/auth/login", data={"username": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": "Bearer " + r.json()["access_token"]}


with TestClient(app) as c:
    # 1. register three users
    test_password = "CivicFlow!Test2026"
    r = c.post("/auth/register", json={"full_name": "Cathy Citizen", "email": "cit@x.com", "password": test_password})
    assert r.status_code == 201, r.text
    r = c.post("/auth/register", json={"full_name": "Adam Admin", "email": "adm@x.com", "password": test_password,
                                       "role": "admin", "signup_key": "test-key"})
    assert r.status_code == 201, r.text
    r = c.post("/auth/register", json={"full_name": "Wally Worker", "email": "wor@x.com", "password": test_password,
                                       "role": "worker", "signup_key": "test-key"})
    assert r.status_code == 201, r.text
    worker_id = r.json()["id"]
    # wrong key must fail
    r = c.post("/auth/register", json={"full_name": "Evil", "email": "ev@x.com", "password": test_password,
                                       "role": "admin", "signup_key": "wrong"})
    assert r.status_code == 403
    # duplicate email must fail
    r = c.post("/auth/register", json={"full_name": "Cathy 2", "email": "cit@x.com", "password": test_password})
    assert r.status_code == 400

    # 2. login
    cit, adm, wor = login(c, "cit@x.com", test_password), login(c, "adm@x.com", test_password), login(c, "wor@x.com", test_password)
    assert c.post("/auth/login", data={"username": "cit@x.com", "password": "bad"}).status_code == 401
    r = c.patch("/auth/me", headers=cit, json={"full_name": "Cathy Citizen Updated", "email": "citizen-updated@x.com"})
    assert r.status_code == 200 and r.json()["full_name"] == "Cathy Citizen Updated", r.text
    assert c.patch("/auth/me", headers=cit, json={"email": "adm@x.com"}).status_code == 400

    # 3. citizen submits complaint with image
    png = b"\x89PNG\r\n\x1a\n" + b"0" * 50
    r = c.post("/complaints/", headers=cit,
               data={"title": "Big pothole", "description": "Deep pothole near school", "category": "pothole",
                     "latitude": "12.9716", "longitude": "77.5946", "address": "MG Road"},
               files={"image": ("p.png", png, "image/png")})
    assert r.status_code == 201, r.text
    cid = r.json()["id"]
    assert r.json()["status"] == "pending" and r.json()["image_url"]
    assert c.get(r.json()["image_url"]).status_code == 200

    # 4. role protection
    assert c.get("/admin/complaints", headers=cit).status_code == 403
    assert c.get("/admin/complaints").status_code == 401
    assert c.get("/maintenance/tasks", headers=cit).status_code == 403

    # 5. citizen views own + public map list
    assert len(c.get("/complaints/my", headers=cit).json()) == 1
    assert len(c.get("/complaints/").json()) == 1

    # 6. admin views, cannot assign before verifying, then verifies and assigns
    assert len(c.get("/admin/complaints", headers=adm).json()) == 1
    r = c.post("/admin/maintenance/assign", headers=adm, json={"complaint_id": cid, "worker_id": worker_id})
    assert r.status_code == 400
    r = c.patch(f"/admin/complaints/{cid}/verify", headers=adm)
    assert r.status_code == 200 and r.json()["status"] == "verified", r.text
    r = c.post("/admin/maintenance/assign", headers=adm, json={"complaint_id": cid, "worker_id": worker_id, "notes": "Urgent"})
    assert r.status_code == 201, r.text
    task_id = r.json()["id"]

    # 7. worker sees task and updates status
    tasks = c.get("/maintenance/tasks", headers=wor).json()
    assert len(tasks) == 1 and tasks[0]["id"] == task_id
    r = c.patch(f"/maintenance/tasks/{task_id}/status", headers=wor, json={"status": "completed"})
    assert r.status_code == 400  # must start work first
    r = c.patch(f"/maintenance/tasks/{task_id}/status", headers=wor, json={"status": "in_progress"})
    assert r.status_code == 200, r.text
    r = c.patch(f"/maintenance/tasks/{task_id}/status", headers=wor, json={"status": "completed", "note": "Filled"})
    assert r.status_code == 200, r.text

    # 8. citizen tracks status + history
    r = c.get(f"/complaints/{cid}", headers=cit)
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "resolved"
    assert [h["new_status"] for h in body["history"]] == ["pending", "verified", "assigned", "in_progress", "resolved"]
    assert body["latitude"] == 12.9716

    # 9. reject flow
    r = c.post("/complaints/", headers=cit, data={"title": "Spam", "description": "not real", "category": "other",
                                                  "latitude": "10", "longitude": "10"})
    rid = r.json()["id"]
    r = c.patch(f"/admin/complaints/{rid}/reject", headers=adm, json={"reason": "Not a real issue"})
    assert r.status_code == 200 and r.json()["status"] == "rejected"

print("ALL TESTS PASSED")
