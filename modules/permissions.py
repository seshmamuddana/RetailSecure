
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from database.models import Employee
from database.session import get_db
from modules.token import verify_access_token


security = HTTPBearer()


ROLE_PERMISSIONS = {
    "Cashier": [
        "view_own_profile"
    ],

    "Inventory Clerk": [
        "view_own_profile"
    ],

    "Store Manager": [
        "view_own_profile",
        "view_employees",
        "manage_employees",
        "view_audit_logs"
    ],

    "Owner/Admin": [
        "view_own_profile",
        "view_employees",
        "manage_employees",
        "manage_roles",
        "view_audit_logs"
    ]
}


def get_current_employee(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    employee_id = verify_access_token(token)

    employee = db.query(Employee).filter(
        Employee.employee_id == employee_id
    ).first()

    if not employee or not employee.is_active:
        raise HTTPException(
            status_code=401,
            detail="Invalid or inactive employee"
        )

    return employee


def has_permission(role: str, permission: str):
    return permission in ROLE_PERMISSIONS.get(role, [])


def require_permission(permission: str):
    def permission_checker(
        employee: Employee = Depends(get_current_employee)
    ):
        if not has_permission(employee.role, permission):
            raise HTTPException(
                status_code=403,
                detail="You do not have permission to perform this action"
            )

        return employee

    return permission_checker
