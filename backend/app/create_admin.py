from getpass import getpass
from sqlalchemy import select
from app.database import Base, engine, SessionLocal
from app.models import User, Role
from app.security import hash_password

def main():
    Base.metadata.create_all(bind=engine)
    email = input("Correo del administrador: ").strip().lower()
    password = getpass("Contraseña (mínimo 12 caracteres): ")
    if len(password) < 12:
        raise SystemExit("La contraseña debe tener al menos 12 caracteres.")
    db = SessionLocal()
    try:
        if db.scalar(select(User).where(User.email == email)):
            raise SystemExit("Ya existe un usuario con ese correo.")
        db.add(User(email=email, password_hash=hash_password(password), role=Role.admin))
        db.commit()
        print("Administrador creado.")
    finally:
        db.close()

if __name__ == "__main__":
    main()
