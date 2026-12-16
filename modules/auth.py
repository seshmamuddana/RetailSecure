
import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session
from pwdlib import PasswordHash

from database.models import Employee, LoginAttempt, AuditLog
from modules.token import create_access_token


password_hash = PasswordHash.recommended()


def record_audit(
    db: Session,
    employee_id: str,
    action: str,
    description: str
):
    log = AuditLog(
        employee_id=employee_id,
        action=action,
        description=description
    )
    db.add(log)


def signup(
    db: Session,
    name: str,
    email: str,
    password: str,
    role: str
):
    existing_employee = db.query(Employee).filter(
        Employee.email == email
    ).first()

    if existing_employee:
        return {"error": "Email already registered"}

    if len(password) < 8:
        return {
            "error": "Password must contain at least 8 characters"
        }

    allowed_roles = [
        "Cashier",
        "Inventory Clerk",
        "Store Manager"
    ]

    if role not in allowed_roles:
        return {"error": "Invalid role"}

    employee = Employee(
        employee_id=str(uuid.uuid4())[:8].upper(),
        name=name,
        email=email,
        password_hash=password_hash.hash(password),
        role=role
    )

    db.add(employee)
    db.commit()
    db.refresh(employee)

    record_audit(
        db,
        employee.employee_id,
        "SIGNUP",
        "New employee registered"
    )

    db.commit()

    return {
        "message": "Signup successful",
        "employee_id": employee.employee_id,
        "name": employee.name,
        "role": employee.role
    }


def signin(
    db: Session,
    email: str,
    password: str,
    ip_address: str = None
):
    employee = db.query(Employee).filter(
        Employee.email == email
    ).first()

    if not employee:
        attempt = LoginAttempt(
            email=email,
            success=False,
            ip_address=ip_address
        )

        db.add(attempt)

        record_audit(
            db,
            None,
            "FAILED_SIGNIN",
            "Signin failed for an unregistered email"
        )

        db.commit()

        return {"error": "Invalid email or password"}

    if not employee.is_active:
        record_audit(
            db,
            employee.employee_id,
            "FAILED_SIGNIN",
            "Signin attempted on an inactive account"
        )

        db.commit()

        return {"error": "Account is inactive"}

    now = datetime.now(timezone.utc)

    if employee.locked_until:
        locked_until = employee.locked_until

        if locked_until.tzinfo is None:
            locked_until = locked_until.replace(
                tzinfo=timezone.utc
            )

        if locked_until > now:
            record_audit(
                db,
                employee.employee_id,
                "LOCKED_SIGNIN",
                "Signin attempted while account was locked"
            )

            db.commit()

            return {
                "error": "Account locked. Try again later."
            }

        employee.failed_login_attempts = 0
        employee.locked_until = None

    success = password_hash.verify(
        password,
        employee.password_hash
    )

    if success:
        employee.failed_login_attempts = 0
        employee.locked_until = None

        record_audit(
            db,
            employee.employee_id,
            "SUCCESSFUL_SIGNIN",
            "Employee signed in successfully"
        )

    else:
        employee.failed_login_attempts += 1

        record_audit(
            db,
            employee.employee_id,
            "FAILED_SIGNIN",
            "Incorrect password entered"
        )

        if employee.failed_login_attempts >= 5:
            employee.locked_until = (
                now + timedelta(minutes=15)
            )

            record_audit(
                db,
                employee.employee_id,
                "ACCOUNT_LOCKED",
                "Account locked after five failed signin attempts"
            )

    attempt = LoginAttempt(
        employee_id=employee.employee_id,
        email=email,
        success=success,
        ip_address=ip_address
    )

    db.add(attempt)
    db.commit()

    if not success:
        if employee.locked_until:
            return {
                "error": "Account locked for 15 minutes"
            }

        return {"error": "Invalid email or password"}

    access_token = create_access_token(
        employee.employee_id
    )

    return {
        "message": "Signin successful",
        "access_token": access_token,
        "token_type": "bearer",
        "employee_id": employee.employee_id,
        "name": employee.name,
        "role": employee.role
    }
