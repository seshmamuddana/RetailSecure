
import os

from fastapi import FastAPI, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database.session import get_db
from database.models import Employee
from modules.auth import signup, signin
from modules.permissions import require_permission
from modules.employees import update_employee_status
from modules.audit import get_audit_logs
from modules.roles import update_employee_role
from schemas.auth import SignupRequest, SigninRequest


app = FastAPI(title="RetailSecure")


FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://127.0.0.1:5500"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        FRONTEND_URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "RetailSecure API is running"}


@app.post("/signup")
def register(
    request: SignupRequest,
    db: Session = Depends(get_db)
):
    return signup(
        db,
        request.name,
        request.email,
        request.password,
        request.role
    )


@app.post("/signin")
def login(
    request: SigninRequest,
    http_request: Request,
    db: Session = Depends(get_db)
):
    ip_address = (
        http_request.client.host
        if http_request.client else None
    )

    return signin(
        db,
        request.email,
        request.password,
        ip_address
    )


@app.get("/profile")
def view_profile(
    employee=Depends(require_permission("view_own_profile"))
):
    return {
        "employee_id": employee.employee_id,
        "name": employee.name,
        "email": employee.email,
        "role": employee.role
    }


@app.get("/employees")
def view_employees(
    employee=Depends(require_permission("view_employees")),
    db: Session = Depends(get_db)
):
    employees = db.query(Employee).all()

    return [
        {
            "employee_id": emp.employee_id,
            "name": emp.name,
            "email": emp.email,
            "role": emp.role,
            "is_active": emp.is_active
        }
        for emp in employees
    ]


@app.patch("/employees/{target_employee_id}/status")
def change_employee_status(
    target_employee_id: str,
    is_active: bool,
    performed_by=Depends(require_permission("manage_employees")),
    db: Session = Depends(get_db)
):
    return update_employee_status(
        db,
        target_employee_id,
        is_active,
        performed_by
    )


@app.patch("/employees/{target_employee_id}/role")
def change_employee_role(
    target_employee_id: str,
    new_role: str,
    performed_by=Depends(require_permission("manage_roles")),
    db: Session = Depends(get_db)
):
    return update_employee_role(
        db,
        target_employee_id,
        new_role,
        performed_by
    )


@app.get("/audit-logs")
def view_audit_logs(
    employee=Depends(require_permission("view_audit_logs")),
    db: Session = Depends(get_db)
):
    return get_audit_logs(db)
