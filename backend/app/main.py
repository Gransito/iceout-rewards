
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.database import Base, engine, get_db
from app.models import User, Customer, LoyaltyCard, StampTransaction, RewardRedemption, Role
from app.schemas import (
    LoginIn,
    TokenOut,
    UserOut,
    CustomerCreate,
    CustomerOut,
    StampChange,
    RewardRedemptionOut,
    StaffCreate,
    StaffOut,
    StaffStatusUpdate
)
from app.security import (
    verify_password,
    create_access_token,
    current_user,
    staff_or_admin,
    admin_only,
    hash_password
)
from app.config import settings
from sqlalchemy import update
from datetime import datetime, timezone


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(title="ICEOUT Rewards API", version="0.2.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        settings.frontend_url
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "iceout-rewards-api"}


def authenticate_user(email: str, password: str, db: Session):
    user = db.scalar(select(User).where(User.email == email))

    if not user or not user.active or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=401,
            detail="Correo o contraseña incorrectos"
        )

    return {
        "access_token": create_access_token(user),
        "token_type": "bearer"
    }


@app.post("/auth/login", response_model=TokenOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    return authenticate_user(data.email, data.password, db)



@app.post("/auth/token", response_model=TokenOut)
def login_swagger(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    return authenticate_user(form_data.username, form_data.password, db)


@app.get("/auth/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user

def customer_payload(customer: Customer):
    card = customer.loyalty_card
    return CustomerOut(id=customer.id, full_name=customer.full_name, phone=customer.phone,
        email=customer.email, stamps=card.stamps, stamps_required=settings.stamps_required,
        reward_available=card.reward_available)


@app.post("/public/register", response_model=CustomerOut)
def public_register(data: CustomerCreate, db: Session = Depends(get_db)):
    """Public QR enrollment. Add rate limiting and privacy-consent versioning before production."""
    if db.scalar(select(Customer).where(Customer.phone == data.phone)):
        raise HTTPException(status_code=409, detail="Este celular ya está registrado. Solicita ayuda a nuestro equipo.")
    customer = Customer(full_name=data.full_name, phone=data.phone, email=data.email)
    db.add(customer)
    db.flush()
    card = LoyaltyCard(customer_id=customer.id)
    db.add(card)
    db.commit()
    db.refresh(customer)
    return customer_payload(customer)

@app.post("/customers", response_model=CustomerOut)
def create_customer(data: CustomerCreate, db: Session = Depends(get_db),
                    user: User = Depends(staff_or_admin)):
    if db.scalar(select(Customer).where(Customer.phone == data.phone)):
        raise HTTPException(status_code=409, detail="Ya existe un cliente con ese teléfono")
    customer = Customer(full_name=data.full_name, phone=data.phone, email=data.email)
    db.add(customer)
    db.flush()
    card = LoyaltyCard(customer_id=customer.id)
    db.add(card)
    db.commit()
    db.refresh(customer)
    return customer_payload(customer)

@app.get("/customers", response_model=list[CustomerOut])
def list_customers(search: str | None = Query(default=None, max_length=100),
                   db: Session = Depends(get_db), user: User = Depends(staff_or_admin)):
    stmt = select(Customer).order_by(Customer.created_at.desc())
    if search:
        stmt = stmt.where((Customer.full_name.ilike(f"%{search}%")) | (Customer.phone.ilike(f"%{search}%")))
    customers = db.scalars(stmt.limit(100)).all()
    return [customer_payload(c) for c in customers]

@app.get("/customers/{customer_id}", response_model=CustomerOut)
def get_customer(customer_id: str, db: Session = Depends(get_db),
                 user: User = Depends(staff_or_admin)):
    customer = db.get(Customer, customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return customer_payload(customer)

@app.post("/customers/{customer_id}/stamps", response_model=CustomerOut)

def change_stamps(customer_id: str, data: StampChange, db: Session = Depends(get_db),
                  user: User = Depends(staff_or_admin)):
    customer = db.scalar(select(Customer).where(Customer.id == customer_id).with_for_update())
    if not customer:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    card = customer.loyalty_card
    if data.operation == "add":
        if card.reward_available:
            raise HTTPException(status_code=409, detail="La recompensa debe redimirse antes de acumular más sellos")
        new_balance = card.stamps + data.quantity
        if new_balance >= settings.stamps_required:
            card.stamps = 0
            card.reward_available = True
        else:
            card.stamps = new_balance
    else:
        if data.quantity > card.stamps:
            raise HTTPException(status_code=400, detail="No se pueden quitar más sellos de los acumulados")
        card.stamps -= data.quantity
    card.updated_at = __import__("datetime").datetime.now(__import__("datetime").timezone.utc)
    db.add(StampTransaction(card_id=card.id, performed_by=user.id,
        operation=data.operation, quantity=data.quantity, balance_after=card.stamps,
        note=data.note))
    db.commit()
    db.refresh(customer)
    return customer_payload(customer)

@app.get("/customers/{customer_id}/stamps/history")
def stamp_history(customer_id: str, db: Session = Depends(get_db),
                  user: User = Depends(staff_or_admin)):
    customer = db.get(Customer, customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    rows = db.scalars(select(StampTransaction).where(
        StampTransaction.card_id == customer.loyalty_card.id
    ).order_by(StampTransaction.created_at.desc()).limit(100)).all()
    return [{"id": r.id, "operation": r.operation, "quantity": r.quantity,
             "balance_after": r.balance_after, "performed_by": r.performed_by,
             "note": r.note, "created_at": r.created_at} for r in rows]


@app.post(
    "/customers/{customer_id}/rewards/redeem",
    response_model=RewardRedemptionOut
)
def redeem_reward(
    customer_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(staff_or_admin)
):
    try:
        customer = db.scalar(
            select(Customer).where(Customer.id == customer_id)
        )

        if not customer:
            raise HTTPException(
                status_code=404,
                detail="Cliente no encontrado"
            )

        card = customer.loyalty_card

        if not card:
            raise HTTPException(
                status_code=404,
                detail="El cliente no tiene una tarjeta"
            )

        result = db.execute(
            update(LoyaltyCard)
            .where(
                LoyaltyCard.id == card.id,
                LoyaltyCard.reward_available.is_(True)
            )
            .values(
                reward_available=False,
                updated_at=datetime.now(timezone.utc)
            )
        )

        if result.rowcount != 1:
            raise HTTPException(
                status_code=409,
                detail="Esta recompensa ya fue redimida o no está disponible"
            )

        redemption = RewardRedemption(
            card_id=card.id,
            customer_id=customer.id,
            performed_by=user.id,
            reward_name="Granizado gratis de 9 oz"
        )

        db.add(redemption)
        db.commit()
        db.refresh(redemption)

        return redemption

    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="No fue posible registrar la redención"
        )


@app.get(
    "/customers/{customer_id}/rewards/history",
    response_model=list[RewardRedemptionOut]
)
def reward_history(
    customer_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(staff_or_admin)
):
    customer = db.get(Customer, customer_id)

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Cliente no encontrado"
        )

    rows = db.scalars(
        select(RewardRedemption)
        .where(RewardRedemption.customer_id == customer_id)
        .order_by(RewardRedemption.redeemed_at.desc())
        .limit(100)
    ).all()

    return rows


@app.post("/admin/staff", response_model=StaffOut, status_code=201)
def create_staff(
    data: StaffCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(admin_only)
):
    email = data.email.lower()

    existing = db.scalar(
        select(User).where(User.email == email)
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Ya existe un usuario con ese correo"
        )

    staff = User(
        email=email,
        password_hash=hash_password(data.password),
        role=Role.staff,
        active=True
    )

    db.add(staff)

    try:
        db.commit()
        db.refresh(staff)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="No fue posible registrar ese correo"
        )

    return staff


@app.get("/admin/staff", response_model=list[StaffOut])
def list_staff(
    db: Session = Depends(get_db),
    admin: User = Depends(admin_only)
):
    return db.scalars(
        select(User)
        .where(User.role == Role.staff)
        .order_by(User.created_at.desc())
    ).all()


@app.patch("/admin/staff/{user_id}/status", response_model=StaffOut)
def update_staff_status(
    user_id: str,
    data: StaffStatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(admin_only)
):
    staff = db.get(User, user_id)

    if not staff:
        raise HTTPException(
            status_code=404,
            detail="Usuario no encontrado"
        )

    if staff.role != Role.staff:
        raise HTTPException(
            status_code=403,
            detail="No se puede modificar una cuenta administradora"
        )

    staff.active = data.active

    db.commit()
    db.refresh(staff)

    return staff
