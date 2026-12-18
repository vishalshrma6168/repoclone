from datetime import date
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class LoginInput(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class RegisterInput(LoginInput):
    full_name: str = Field(min_length=2, max_length=180)
    role: str = "student"
    student_number: str | None = None
    department: str = ""
    year: int = Field(default=1, ge=1, le=8)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    full_name: str
    role: str
    is_active: bool


class StudentCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str = Field(min_length=10)
    student_number: str
    department: str = ""
    year: int = Field(default=1, ge=1, le=8)


class CourseCreate(BaseModel):
    code: str
    name: str
    credits: int = Field(default=3, ge=1, le=12)


class AttendanceCreate(BaseModel):
    student_id: int
    course_id: int
    session_date: date = Field(default_factory=date.today)
    status: str = "present"


class MarkCreate(BaseModel):
    student_id: int
    course_id: int
    assessment: str
    score: float = Field(ge=0)
    max_score: float = Field(default=100, gt=0)


class ChatInput(BaseModel):
    question: str = Field(min_length=2, max_length=2000)
