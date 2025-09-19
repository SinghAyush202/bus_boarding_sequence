@echo off
echo 🚌 Bus Boarding Sequence Generator - Setup Script
echo =================================================

REM Backend setup
echo 📦 Setting up backend...
cd backend
call npm install
if %ERRORLEVEL% neq 0 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
echo ✅ Backend dependencies installed successfully

REM Frontend setup
echo 🎨 Setting up frontend...
cd ..\frontend
call npm install
if %ERRORLEVEL% neq 0 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)
echo ✅ Frontend dependencies installed successfully

echo.
echo 🎉 Setup completed successfully!
echo.
echo Next steps:
echo 1. Start MongoDB: mongod
echo 2. Start backend: cd backend ^&^& npm run dev
echo 3. Start frontend: cd frontend ^&^& ng serve
echo 4. Open http://localhost:4200 in your browser
echo.
echo 📚 Check README.md for detailed instructions
pause