from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session
from .database import get_db
from .dependencies import current_user, require_roles
from .models import Attendance, ChatbotConversation, Course, Mark, Student, Teacher, User
from .schemas import AttendanceCreate, ChatInput, CourseCreate, LoginInput, MarkCreate, RegisterInput, StudentCreate, UserOut
from .security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/v1")


@router.post("/auth/register", response_model=UserOut, status_code=201)
def register(data: RegisterInput, db: Session = Depends(get_db)):
    if data.role not in {"student", "teacher"}:
        raise HTTPException(400, "Self-registration is limited to student and teacher accounts")
    if db.query(User).filter(func.lower(User.email) == data.email.lower()).first():
        raise HTTPException(409, "Email already registered")
    user = User(email=data.email.lower(), full_name=data.full_name, role=data.role, password_hash=hash_password(data.password))
    db.add(user); db.flush()
    if data.role == "student":
        db.add(Student(user_id=user.id, student_number=data.student_number or f"STU-{user.id:06d}", department=data.department, year=data.year))
    else:
        db.add(Teacher(user_id=user.id, employee_number=data.student_number or f"TCH-{user.id:06d}", department=data.department))
    db.commit(); db.refresh(user)
    return user


@router.post("/auth/login")
def login(data: LoginInput, db: Session = Depends(get_db)):
    user = db.query(User).filter(func.lower(User.email) == data.email.lower()).first()
    if not user or not verify_password(data.password, user.password_hash) or not user.is_active:
        raise HTTPException(401, "Incorrect email or password")
    return {"access_token": create_access_token(user.id, user.role), "token_type": "bearer", "user": UserOut.model_validate(user)}


@router.get("/auth/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user


@router.post("/auth/forgot-password")
def forgot_password():
    # Safe response; a real reset requires a configured email delivery service and single-use reset tokens.
    return {"message": "If the account exists, password reset instructions will be sent."}


@router.get("/dashboard")
def dashboard(user: User = Depends(current_user), db: Session = Depends(get_db)):
    totals = {"students": db.query(Student).count(), "teachers": db.query(Teacher).count(), "courses": db.query(Course).count(), "attendance_records": db.query(Attendance).count()}
    if user.role == "student":
        student = db.query(Student).filter_by(user_id=user.id).first()
        totals["my_marks"] = db.query(Mark).filter_by(student_id=student.id).count() if student else 0
    return {"user": UserOut.model_validate(user), "totals": totals}


@router.get("/students")
def students(q: str = "", skip: int = 0, limit: int = 50, db: Session = Depends(get_db), _: User = Depends(require_roles("admin", "teacher"))):
    limit = min(max(limit, 1), 100)
    query = db.query(Student, User).join(User).filter(User.full_name.ilike(f"%{q}%") | User.email.ilike(f"%{q}%"))
    return [{"id": s.id, "user_id": u.id, "name": u.full_name, "email": u.email, "student_number": s.student_number, "department": s.department, "year": s.year} for s, u in query.offset(skip).limit(limit).all()]


@router.post("/students", status_code=201)
def create_student(data: StudentCreate, db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    if db.query(User).filter_by(email=data.email.lower()).first() or db.query(Student).filter_by(student_number=data.student_number).first():
        raise HTTPException(409, "Email or student number already exists")
    user = User(email=data.email.lower(), full_name=data.full_name, role="student", password_hash=hash_password(data.password))
    db.add(user); db.flush()
    student = Student(user_id=user.id, student_number=data.student_number, department=data.department, year=data.year)
    db.add(student); db.commit(); db.refresh(student)
    return {"id": student.id, "name": user.full_name, "student_number": student.student_number}


@router.get("/courses")
def courses(db: Session = Depends(get_db), _: User = Depends(current_user)):
    return db.query(Course).order_by(Course.code).all()


@router.post("/courses", status_code=201)
def create_course(data: CourseCreate, db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    if db.query(Course).filter_by(code=data.code).first():
        raise HTTPException(409, "Course code already exists")
    course = Course(**data.model_dump()); db.add(course); db.commit(); db.refresh(course); return course


@router.post("/attendance", status_code=201)
def mark_attendance(data: AttendanceCreate, db: Session = Depends(get_db), _: User = Depends(require_roles("admin", "teacher"))):
    if data.status not in {"present", "absent", "late"}:
        raise HTTPException(422, "Invalid attendance status")
    if db.query(Attendance).filter_by(student_id=data.student_id, course_id=data.course_id, session_date=data.session_date).first():
        raise HTTPException(409, "Attendance already recorded for this session")
    record = Attendance(**data.model_dump(), method="manual"); db.add(record); db.commit(); db.refresh(record); return record


@router.get("/attendance")
def attendance(student_id: int | None = None, db: Session = Depends(get_db), user: User = Depends(current_user)):
    query = db.query(Attendance)
    if user.role == "student":
        student = db.query(Student).filter_by(user_id=user.id).first()
        student_id = student.id if student else -1
    if student_id:
        query = query.filter_by(student_id=student_id)
    return query.order_by(Attendance.session_date.desc()).limit(500).all()


@router.post("/marks", status_code=201)
def add_mark(data: MarkCreate, db: Session = Depends(get_db), _: User = Depends(require_roles("admin", "teacher"))):
    if data.score > data.max_score:
        raise HTTPException(422, "Score cannot exceed maximum score")
    record = Mark(**data.model_dump()); db.add(record); db.commit(); db.refresh(record); return record


@router.get("/marks")
def marks(student_id: int | None = None, db: Session = Depends(get_db), user: User = Depends(current_user)):
    query = db.query(Mark)
    if user.role == "student":
        student = db.query(Student).filter_by(user_id=user.id).first(); student_id = student.id if student else -1
    if student_id: query = query.filter_by(student_id=student_id)
    return query.order_by(Mark.id.desc()).limit(500).all()


@router.post("/ai/performance")
def performance(data: dict, _: User = Depends(current_user)):
    from ai_models.predict import predict_performance
    result = predict_performance(float(data.get("average_marks", 0)), float(data.get("attendance_rate", 0)))
    return {**result, "disclaimer": "Demo estimate only; not validated for real academic decisions."}


@router.post("/ai/placement")
def placement(data: dict, _: User = Depends(current_user)):
    marks_value = min(max(float(data.get("average_marks", 0)), 0), 100)
    attendance_value = min(max(float(data.get("attendance_rate", 0)), 0), 100)
    skills = data.get("skills", [])
    score = round(0.55 * marks_value + 0.2 * attendance_value + min(len(skills), 5) * 5, 1)
    return {"readiness_score": min(score, 100), "skill_gaps": ["Problem solving", "Communication"] if len(skills) < 3 else [], "resources": ["Practice data structures", "Build a portfolio project"], "disclaimer": "Readiness estimate only; placement is not guaranteed."}


@router.post("/chat")
def chat(data: ChatInput, db: Session = Depends(get_db), user: User = Depends(current_user)):
    answer = "I can help with courses, attendance, exams, and college services. Please ask a specific question."
    record = ChatbotConversation(user_id=user.id, question=data.question, answer=answer)
    db.add(record); db.commit()
    return {"answer": answer, "source": "college assistant"}
