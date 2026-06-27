@echo off
title TaiBu License Generator - Compile
echo TaiBu AI - License Key Generator
echo ====================================
echo.

where dotnet >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: .NET SDK not found.
    echo Please install .NET 8 SDK from:
    echo https://dotnet.microsoft.com/en-us/download/dotnet/8.0
    echo.
    pause
    exit /b 1
)

echo Compiling ...
dotnet publish generate_license.csproj -o . -c Release >nul 2>&1

if %errorlevel% equ 0 (
    echo.
    echo SUCCESS! generate_license.exe is ready.
    echo Double-click generate_license.exe to run.
    echo.
    dir generate_license.exe
) else (
    echo.
    echo FAILED. Please check for errors above.
)

echo.
pause
