
from fastapi import HTTPException
from sqlalchemy.orm import Session

from database.models import Employee, AuditLog


def update_employee_status(
    db: Session,
    target_employee_id: str,
    is_active: bool,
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

    # Prevent employees from deactivating their own accounts

    if employee.employee_id == performed_by.employee_id and not is_active:
        raise HTTPException(
            status_code=400,
            detail="You cannot deactivate your own account"
        )

    # Store Managers cannot modify Store Managers or Owner/Admin accounts

    if performed_by.role == "Store Manager":
        if employee.role in ["Store Manager", "Owner/Admin"]:
            raise HTTPException(
                status_code=403,
                detail="Store Managers cannot modify this employee account"
            )

    # Owner/Admin cannot modify another Owner/Admin account

    elif performed_by.role == "Owner/Admin":
        if employee.role == "Owner/Admin":
            raise HTTPException(
                status_code=403,
                detail="You cannot modify another Owner/Admin account"
            )

    else:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to manage employee accounts"
        )

    if employee.is_active == is_active:
        return {
            "message": "Employee account is already in the requested status",
            "employee_id": employee.employee_id,
            "is_active": employee.is_active
        }

    employee.is_active = is_active

    log = AuditLog(
        employee_id=performed_by.employee_id,
        action="EMPLOYEE_STATUS_UPDATED",
        description=(
            f"Employee {employee.employee_id} account "
            f"{'activated' if is_active else 'deactivated'} "
            f"by {performed_by.role}"
        )
    )

    db.add(log)
    db.commit()
    db.refresh(employee)

    return {
        "message": "Employee account status updated successfully",
        "employee_id": employee.employee_id,
        "name": employee.name,
        "is_active": employee.is_active
    }
