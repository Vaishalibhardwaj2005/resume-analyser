"""
Create Admin and Test Users for Resume Analyzer
Run this script once to set up initial users
"""

import os
import uuid
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

ACCOUNT_PASSWORDS = {
    "admin": os.getenv("ADMIN_PASSWORD"),
    "test": os.getenv("TEST_USER_PASSWORD"),
    "demo": os.getenv("DEMO_USER_PASSWORD"),
}
missing_passwords = [name for name, password in ACCOUNT_PASSWORDS.items() if not password]
if missing_passwords:
    raise RuntimeError(
        f"Set the following variables in backend/.env before running this script: "
        f"{', '.join(f'{name.upper()}_PASSWORD' for name in missing_passwords)}"
    )

from main import Base, SessionLocal, User, engine, get_password_hash

def create_user(email, name, password, role="user", auto_verify=True):
    """
    Create a new user in the database
    
    Args:
        email (str): User's email address
        name (str): User's full name
        password (str): User's password
        role (str): 'admin' or 'user'
        auto_verify (bool): Whether to auto-verify the user
    
    Returns:
        bool: True if user created successfully, False otherwise
    """
    db = SessionLocal()
    
    try:
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            print(f"❌ User with email '{email}' already exists!")
            return False
        
        # Create new user
        user = User(
            id=str(uuid.uuid4()),
            email=email,
            name=name,
            password_hash=get_password_hash(password),
            role=role,
            is_verified=auto_verify,
            created_at=datetime.utcnow()
        )
        
        db.add(user)
        db.commit()
        
        print(f"✅ {role.capitalize()} user created successfully!")
        print(f"   Email: {email}")
        print(f"   Role: {role}")
        print(f"   Verified: {auto_verify}")
        print("-" * 40)
        
        return True
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error creating user: {str(e)}")
        return False
    finally:
        db.close()

def list_all_users():
    """Display all existing users in the database"""
    db = SessionLocal()
    try:
        users = db.query(User).all()
        if not users:
            print("📭 No users found in database.")
            return
        
        print("\n" + "=" * 50)
        print("Existing Users")
        print("=" * 50)
        for user in users:
            print(f"\n📧 {user.email}")
            print(f"   Name: {user.name}")
            print(f"   Role: {user.role}")
            print(f"   Verified: {'✅' if user.is_verified else '❌'}")
            print(f"   Created: {user.created_at.strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 50)
    finally:
        db.close()

def delete_user(email):
    """Delete a user by email"""
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if not user:
            print(f"❌ User '{email}' not found!")
            return False
        
        db.delete(user)
        db.commit()
        print(f"✅ User '{email}' deleted successfully!")
        return True
    except Exception as e:
        db.rollback()
        print(f"❌ Error deleting user: {str(e)}")
        return False
    finally:
        db.close()

def main():
    """Main function to create admin and test users"""
    print("=" * 60)
    print("🚀 Resume Analyzer - User Setup Script")
    print("=" * 60)
    print()
    
    # Create tables if they don't exist
    try:
        Base.metadata.create_all(bind=engine)
        print("✅ Database tables checked/created.")
    except Exception as e:
        print(f"❌ Error creating tables: {str(e)}")
        return
    
    print("\n" + "-" * 60)
    print("Creating Users")
    print("-" * 60)
    print()
    
    admin_created = create_user(
        email="admin@resumeanalyzer.com",
        name="Admin User",
        password=ACCOUNT_PASSWORDS["admin"],
        role="admin",
        auto_verify=True
    )
    
    # Create Test User
    test_created = create_user(
        email="test@resumeanalyzer.com",
        name="Test User",
        password=ACCOUNT_PASSWORDS["test"],
        role="user",
        auto_verify=True
    )
    
    # Create additional test user (optional)
    extra_created = create_user(
        email="demo@resumeanalyzer.com",
        name="Demo User",
        password=ACCOUNT_PASSWORDS["demo"],
        role="user",
        auto_verify=True
    )
    
    # Show all users
    list_all_users()

    if not all((admin_created, test_created, extra_created)):
        raise RuntimeError("One or more accounts could not be created; see the errors above.")
    
    print("\n" + "=" * 60)
    print("✅ Setup Complete!")
    print("=" * 60)
    print("\nAccount emails: admin@resumeanalyzer.com, test@resumeanalyzer.com, demo@resumeanalyzer.com")
    print()
    print("🌐 Access the app at: http://localhost:5173")
    print("📚 API Docs at: http://localhost:8000/docs")
    print()

if __name__ == "__main__":
    main()