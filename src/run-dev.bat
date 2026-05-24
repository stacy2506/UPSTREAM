@echo off
REM UPSTREAM - Development Runner (Windows)
REM Runs both frontend and backend concurrently

echo.
echo 🚀 Starting UPSTREAM Development Environment...
echo.

REM Check if Go is installed
where go >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Go is not installed. Please install Go 1.21+ from https://go.dev/dl/
    exit /b 1
)

REM Check if Node is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js/npm is not installed. Please install from https://nodejs.org/
    exit /b 1
)

REM Install backend dependencies
echo 📦 Installing backend dependencies...
cd backend
go mod download
cd ..

REM Install frontend dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing frontend dependencies...
    call npm install
)

echo.
echo ✅ Dependencies installed
echo.

REM Start backend in new window
echo 🔧 Starting backend on http://localhost:8080...
start "UPSTREAM Backend" cmd /k "cd backend && go run cmd/server/main.go"

REM Wait a bit for backend to start
timeout /t 2 /nobreak >nul

REM Start frontend in new window
echo 🎨 Starting frontend on http://localhost:5173...
start "UPSTREAM Frontend" cmd /k "npm run dev"

echo.
echo ✅ UPSTREAM is running!
echo.
echo 📡 Backend:  http://localhost:8080
echo 🎨 Frontend: http://localhost:5173
echo 🗄️  Database: ./backend/chat.db
echo.
echo Close the terminal windows to stop the services
echo.

pause
