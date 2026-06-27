from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String, Boolean, DateTime, func
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from datetime import datetime
from typing import Optional, List

DATABASE_URL = "sqlite:///./teamtracker.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

app = FastAPI(title="Team Availability Tracker API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Model ─────────────────────────────────────────────────────────────────────
class TeamMember(Base):
    __tablename__ = "team_members"
    id               = Column(Integer, primary_key=True, index=True)
    name             = Column(String(100), nullable=False)
    role             = Column(String(100), nullable=False)
    department       = Column(String(100), nullable=False)
    email            = Column(String(255), nullable=False, unique=True)
    avatar_initials  = Column(String(4), nullable=False)
    avatar_color     = Column(String(20), default="blue")
    available        = Column(Boolean, default=True)
    status_note      = Column(String(200), nullable=True)
    timezone         = Column(String(80), default="IST (UTC+5:30)")
    created_at       = Column(DateTime, default=datetime.utcnow)
    updated_at       = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

# ── Schemas ───────────────────────────────────────────────────────────────────
class MemberCreate(BaseModel):
    name:         str
    role:         str
    department:   str
    email:        str
    avatar_color: Optional[str] = "blue"
    timezone:     Optional[str] = "IST (UTC+5:30)"
    status_note:  Optional[str] = None

class MemberUpdate(BaseModel):
    name:         Optional[str] = None
    role:         Optional[str] = None
    department:   Optional[str] = None
    status_note:  Optional[str] = None
    timezone:     Optional[str] = None
    avatar_color: Optional[str] = None

class AvailabilityUpdate(BaseModel):
    available:   bool
    status_note: Optional[str] = None

class MemberResponse(BaseModel):
    id:              int
    name:            str
    role:            str
    department:      str
    email:           str
    avatar_initials: str
    avatar_color:    str
    available:       bool
    status_note:     Optional[str]
    timezone:        str
    created_at:      datetime
    updated_at:      datetime
    class Config:
        from_attributes = True

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def make_initials(name: str) -> str:
    parts = name.strip().split()
    return (parts[0][0] + (parts[-1][0] if len(parts) > 1 else parts[0][1])).upper()

def seed_db(db: Session):
    if db.query(TeamMember).count() > 0:
        return
    seed = [
        {"name": "Arjun Sharma",  "role": "Frontend Developer",  "department": "Engineering",   "email": "arjun@team.dev",  "avatar_color": "blue",   "available": True,  "status_note": None,                       "timezone": "IST (UTC+5:30)"},
        {"name": "Priya Menon",   "role": "Backend Developer",   "department": "Engineering",   "email": "priya@team.dev",  "avatar_color": "purple", "available": True,  "status_note": None,                       "timezone": "IST (UTC+5:30)"},
        {"name": "Rohit Verma",   "role": "UI/UX Designer",      "department": "Design",        "email": "rohit@team.dev",  "avatar_color": "teal",   "available": False, "status_note": "In a design review",       "timezone": "IST (UTC+5:30)"},
        {"name": "Sneha Patel",   "role": "Product Manager",     "department": "Product",       "email": "sneha@team.dev",  "avatar_color": "rose",   "available": True,  "status_note": None,                       "timezone": "IST (UTC+5:30)"},
        {"name": "Kiran Das",     "role": "DevOps Engineer",     "department": "Infrastructure","email": "kiran@team.dev",  "avatar_color": "amber",  "available": False, "status_note": "On leave today",           "timezone": "IST (UTC+5:30)"},
        {"name": "Meera Nair",    "role": "QA Engineer",         "department": "Quality",       "email": "meera@team.dev",  "avatar_color": "green",  "available": True,  "status_note": None,                       "timezone": "IST (UTC+5:30)"},
        {"name": "Aditya Kumar",  "role": "Data Analyst",        "department": "Analytics",     "email": "aditya@team.dev", "avatar_color": "slate",  "available": True,  "status_note": None,                       "timezone": "IST (UTC+5:30)"},
        {"name": "Divya Reddy",   "role": "ML Engineer",         "department": "AI/ML",         "email": "divya@team.dev",  "avatar_color": "blue",   "available": False, "status_note": "Training run in progress", "timezone": "IST (UTC+5:30)"},
    ]
    for m in seed:
        db.add(TeamMember(avatar_initials=make_initials(m["name"]), **m))
    db.commit()

@app.on_event("startup")
def on_startup():
    db = SessionLocal()
    try:
        seed_db(db)
    finally:
        db.close()

# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/members", response_model=List[MemberResponse])
def get_members(db: Session = Depends(get_db)):
    return db.query(TeamMember).order_by(TeamMember.department, TeamMember.name).all()

@app.post("/members", response_model=MemberResponse, status_code=201)
def add_member(body: MemberCreate, db: Session = Depends(get_db)):
    if not body.name.strip() or len(body.name.strip()) < 2:
        raise HTTPException(400, "Name must be at least 2 characters.")
    if not body.role.strip():
        raise HTTPException(400, "Role is required.")
    if not body.department.strip():
        raise HTTPException(400, "Department is required.")
    if not body.email.strip():
        raise HTTPException(400, "Email is required.")
    if db.query(TeamMember).filter(TeamMember.email == body.email.lower()).first():
        raise HTTPException(409, "A member with this email already exists.")
    m = TeamMember(
        name=body.name.strip(), role=body.role.strip(),
        department=body.department.strip(), email=body.email.lower().strip(),
        avatar_initials=make_initials(body.name),
        avatar_color=body.avatar_color or "blue",
        timezone=body.timezone or "IST (UTC+5:30)",
        status_note=body.status_note or None, available=True,
    )
    db.add(m); db.commit(); db.refresh(m)
    return m

@app.patch("/members/{mid}/availability", response_model=MemberResponse)
def update_availability(mid: int, body: AvailabilityUpdate, db: Session = Depends(get_db)):
    m = db.query(TeamMember).filter(TeamMember.id == mid).first()
    if not m: raise HTTPException(404, "Member not found.")
    m.available = body.available
    if body.status_note is not None:
        m.status_note = body.status_note or None
    m.updated_at = datetime.utcnow()
    db.commit(); db.refresh(m)
    return m

@app.patch("/members/{mid}", response_model=MemberResponse)
def update_member(mid: int, body: MemberUpdate, db: Session = Depends(get_db)):
    m = db.query(TeamMember).filter(TeamMember.id == mid).first()
    if not m: raise HTTPException(404, "Member not found.")
    if body.name is not None:
        m.name = body.name.strip()
        m.avatar_initials = make_initials(body.name)
    if body.role is not None:         m.role = body.role.strip()
    if body.department is not None:   m.department = body.department.strip()
    if body.status_note is not None:  m.status_note = body.status_note or None
    if body.timezone is not None:     m.timezone = body.timezone.strip()
    if body.avatar_color is not None: m.avatar_color = body.avatar_color
    m.updated_at = datetime.utcnow()
    db.commit(); db.refresh(m)
    return m

@app.delete("/members/{mid}", status_code=204)
def delete_member(mid: int, db: Session = Depends(get_db)):
    m = db.query(TeamMember).filter(TeamMember.id == mid).first()
    if not m: raise HTTPException(404, "Member not found.")
    db.delete(m); db.commit()

@app.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    total     = db.query(TeamMember).count()
    available = db.query(TeamMember).filter(TeamMember.available == True).count()
    depts     = db.query(TeamMember.department, func.count(TeamMember.id)).group_by(TeamMember.department).all()
    return {"total": total, "available": available, "unavailable": total - available, "departments": {d: n for d, n in depts}}

@app.get("/health")
def health():
    return {"status": "ok", "service": "Team Availability Tracker", "version": "1.0.0"}
