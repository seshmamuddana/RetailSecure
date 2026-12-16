
from sqlalchemy.orm import Session

from database.models import AuditLog


def get_audit_logs(db: Session):
    logs = db.query(AuditLog).order_by(
        AuditLog.created_at.desc()
    ).all()

    return [
        {
            "id": log.id,
            "employee_id": log.employee_id,
            "action": log.action,
            "description": log.description,
            "ip_address": log.ip_address,
            "created_at": log.created_at
        }
        for log in logs
    ]
