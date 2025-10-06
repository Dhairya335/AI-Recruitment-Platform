"""
Quick setup check for AI Recruitment Platform
"""

def check_imports():
    try:
        import fastapi
        import supabase
        import PyPDF2
        import uvicorn
        import jwt
        print("✅ All required packages are installed")
        return True
    except ImportError as e:
        print(f"❌ Missing package: {e}")
        print("Run: pip install -r requirements.txt")
        return False

def check_env():
    import os
    required_vars = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "JWT_SECRET_KEY"]
    missing = []
    
    for var in required_vars:
        if not os.getenv(var):
            missing.append(var)
    
    if missing:
        print(f"❌ Missing environment variables: {', '.join(missing)}")
        print("Check your .env file")
        return False
    else:
        print("✅ Environment variables are set")
        return True

if __name__ == "__main__":
    print("Checking AI Recruitment Platform setup...")
    imports_ok = check_imports()
    env_ok = check_env()
    
    if imports_ok and env_ok:
        print("✅ Setup is complete! You can start the platform.")
    else:
        print("❌ Setup incomplete. Fix the issues above.")