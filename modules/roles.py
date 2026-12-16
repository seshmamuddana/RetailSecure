
from fastapi import HTTPException
from sqlalchemy.orm import Session

from database.models import Employee, AuditLog


ALLOWED_ROLES = [
    "Cashier",
    "Inventory Clerk",
    "Store Manager",
    "Owner/Admin"
]


def update_employee_role(
    db: Session,
    target_employee_id: str,
    new_role: str,
    performed_by: Employee
):

    employee = db.query(Employee).filter(
        Employee.employee_id == target_employee_id
    ).first()

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    if employee.employee_id == performed_by.employee_id:
        raise HTTPException(
            status_code=400,
            detail="You cannot change your own role"
        )

    if new_role not in ALLOWED_ROLES:
        raise HTTPException(
            status_code=400,
            detail="Invalid role selected"
        )

    if employee.role == new_role:
        raise HTTPException(
            status_code=400,
            detail="Employee already has this role"
        )

    # Prevent demoting the last active Owner/Admin

    if employee.role == "Owner/Admin" and new_role != "Owner/Admin":

        active_admins = db.query(Employee).filter(
            Employee.role == "Owner/Admin",
            Employee.is_active == True
        ).count()

        if employee.is_active and active_admins <= 1:
            raise HTTPException(
                status_code=400,
                detail="Cannot demote the last active Owner/Admin"
            )

    old_role = employee.role

    employee.role = new_role

    log = AuditLog(
        employee_id=performed_by.employee_id,
        action="EMPLOYEE_ROLE_UPDATED",
        description=(
            f"Employee {employee.employee_id} role changed "
            f"from {old_role} to {new_role} "
            f"by {performed_by.role}"
        )
    )

    db.add(log)
    db.commit()
    db.refresh(employee)

    return {
        "message": "Employee role updated successfully",
        "employee_id": employee.employee_id,
        "name": employee.name,
        "old_role": old_role,
        "new_role": employee.role
    }
