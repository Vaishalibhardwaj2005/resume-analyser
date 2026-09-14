"""
Create Admin and Test Users for Resume Analyzer
Run this script once to set up initial users
"""

import os
import sys
import uuid
from datetime import datetime
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from passlib.context import CryptContext
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import models and database setup from main_sqlite
from main_sqlite import User, Base, engine, get_password_hash, SessionLocal

# Password hashing (using the same as main_sqlite)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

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
        print(f"   Password: {password}")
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
    
    # Check if database exists
    import os
    if not os.path.exists('resume.db'):
        print("⚠️  Database file 'resume.db' not found!")
        print("   It will be created when you first run the app.")
        print("   Make sure to run 'python main_sqlite.py' first.")
        print()
        response = input("Continue anyway? (y/n): ")
        if response.lower() != 'y':
            print("Exiting...")
            return
    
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
    
    # Create Admin User
    admin_created = create_user(
        email="admin@resumeanalyzer.com",
        name="Admin User",
        password="Admin@123",
        role="admin",
        auto_verify=True
    )
    
    # Create Test User
    test_created = create_user(
        email="test@resumeanalyzer.com",
        name="Test User",
        password="Test@123",
        role="user",
        auto_verify=True
    )
    
    # Create additional test user (optional)
    extra_created = create_user(
        email="demo@resumeanalyzer.com",
        name="Demo User",
        password="Demo@123",
        role="user",
        auto_verify=True
    )
    
    # Show all users
    list_all_users()
    
    print("\n" + "=" * 60)
    print("✅ Setup Complete!")
    print("=" * 60)
    print("\n📋 Login Credentials:")
    print("   ┌──────────────────────────────┬─────────────────┬──────────┐")
    print("   │ Email                        │ Password        │ Role     │")
    print("   ├──────────────────────────────┼─────────────────┼──────────┤")
    print("   │ admin@resumeanalyzer.com     │ Admin@123       │ Admin    │")
    print("   │ test@resumeanalyzer.com      │ Test@123        │ User     │")
    print("   │ demo@resumeanalyzer.com      │ Demo@123        │ User     │")
    print("   └──────────────────────────────┴─────────────────┴──────────┘")
    print()
    print("🌐 Access the app at: http://localhost:5173")
    print("📚 API Docs at: http://localhost:8000/docs")
    print()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⚠️  Script interrupted by user.")
    except Exception as e:
        print(f"\n❌ Unexpected error: {str(e)}")
        import traceback
        traceback.print_exc()
    finally:
        print("\nPress any key to exit...")
        input()