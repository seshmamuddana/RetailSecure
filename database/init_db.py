
from database.connection import engine
from database.base import Base
from database import models

Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")
