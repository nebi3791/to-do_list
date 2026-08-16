from auth import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)
from fastapi import (
    FastAPI,
    Depends,
    HTTPException
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy.orm import Session

from database import (
    engine,
    Base,
    get_db
)

from models import (
    User,
    Task
)

from schemas import (
    UserCreate,
    UserLogin,
    Token,
    TaskCreate,
    TaskResponse
)




# =====================================================
# CREATE APP
# =====================================================

app = FastAPI(
    title="Todo App API"
)


# =====================================================
# DATABASE TABLES
# =====================================================

Base.metadata.create_all(
    bind=engine
)


# =====================================================
# CORS
# =====================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://127.0.0.1:8000",
        "http://localhost:8000"
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# =====================================================
# SECURITY
# =====================================================

security = HTTPBearer()


# =====================================================
# CURRENT USER
# =====================================================

def get_current_user(

    credentials: HTTPAuthorizationCredentials = Depends(
        security
    ),

    db: Session = Depends(get_db)

):

    # Get token from Authorization header

    token = credentials.credentials


    # Decode JWT

    payload = decode_access_token(token)


    if payload is None:

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


    # Get user ID

    user_id = payload.get("sub")


    if user_id is None:

        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )


    # Find user

    user = (
        db.query(User)
        .filter(User.id == int(user_id))
        .first()
    )


    if user is None:

        raise HTTPException(
            status_code=401,
            detail="User not found"
        )


    return user


# =====================================================
# HOME
# =====================================================

@app.get("/")
def home():

    return {
        "message": "Todo API is running"
    }


# =====================================================
# REGISTER
# =====================================================

@app.post("/register")
def register_user(

    user: UserCreate,

    db: Session = Depends(get_db)

):

    # Check username

    existing_username = (
        db.query(User)
        .filter(
            User.username == user.username
        )
        .first()
    )

    if existing_username:

        raise HTTPException(
            status_code=400,
            detail="Username already exists"
        )


    # Check email

    existing_email = (
        db.query(User)
        .filter(
            User.email == user.email
        )
        .first()
    )

    if existing_email:

        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )


    # Hash password

    hashed_password = hash_password(
        user.password
    )


    # Create user

    new_user = User(

        username=user.username,

        email=user.email,

        hashed_password=hashed_password

    )


    db.add(new_user)

    db.commit()

    db.refresh(new_user)


    return {

        "message": "User registered successfully",

        "user_id": new_user.id,

        "username": new_user.username,

        "email": new_user.email

    }

# =====================================================
# LOGIN
# =====================================================

@app.post(
    "/login",
    response_model=Token
)
def login_user(

    user: UserLogin,

    db: Session = Depends(get_db)

):

    # Find user

    existing_user = (
        db.query(User)
        .filter(
            User.username == user.username
        )
        .first()
    )


    if not existing_user:

        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )


    # Verify password

    password_correct = verify_password(

        user.password,

        existing_user.hashed_password

    )


    if not password_correct:

        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )


    # Create JWT

    access_token = create_access_token(
        existing_user.id
    )


    return {

        "access_token": access_token,

        "token_type": "bearer"

    }


# =====================================================
# GET TASKS
# =====================================================

@app.get(
    "/tasks",
    response_model=list[TaskResponse]
)
def get_tasks(

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )

):

    tasks = (
        db.query(Task)
        .filter(
            Task.user_id == current_user.id
        )
        .all()
    )


    return tasks


# =====================================================
# CREATE TASK
# =====================================================

@app.post(
    "/tasks",
    response_model=TaskResponse
)
def create_task(

    task: TaskCreate,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )

):

    new_task = Task(

        title=task.title,

        completed=False,

        user_id=current_user.id

    )


    db.add(new_task)

    db.commit()

    db.refresh(new_task)


    return new_task


# =====================================================
# DELETE TASK
# =====================================================

@app.delete(
    "/tasks/{task_id}"
)
def delete_task(

    task_id: int,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )

):

    task = (
        db.query(Task)
        .filter(

            Task.id == task_id,

            Task.user_id == current_user.id

        )
        .first()
    )


    if not task:

        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )


    db.delete(task)

    db.commit()


    return {

        "message": "Task deleted successfully"

    }


# =====================================================
# COMPLETE TASK
# =====================================================

@app.put(
    "/tasks/{task_id}/complete",
    response_model=TaskResponse
)
def complete_task(

    task_id: int,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )

):

    task = (
        db.query(Task)
        .filter(

            Task.id == task_id,

            Task.user_id == current_user.id

        )
        .first()
    )


    if not task:

        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )


    # Toggle completion

    task.completed = not task.completed


    db.commit()

    db.refresh(task)


    return task