@echo off
echo Creating FX Animations for Tiny Battle Arena...
echo.

REM Check if Aseprite is available
where aseprite >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Aseprite not found in PATH
    echo Please install Aseprite and add it to your PATH
    pause
    exit /b 1
)

echo Found Aseprite, creating animations...
echo.

REM Create impact sparks animation
echo Creating Impact Sparks Animation...
aseprite --batch --script fx_impact_sparks.lua
if %errorlevel% equ 0 (
    echo ✓ Impact sparks animation created
) else (
    echo ✗ Failed to create impact sparks animation
)

REM Create blood splatter animation
echo Creating Blood Splatter Animation...
aseprite --batch --script fx_blood_splatter.lua
if %errorlevel% equ 0 (
    echo ✓ Blood splatter animation created
) else (
    echo ✗ Failed to create blood splatter animation
)

REM Create magic sparkle animation
echo Creating Magic Sparkle Animation...
aseprite --batch --script fx_magic_sparkle.lua
if %errorlevel% equ 0 (
    echo ✓ Magic sparkle animation created
) else (
    echo ✗ Failed to create magic sparkle animation
)

REM Create smoke cloud animation
echo Creating Smoke Cloud Animation...
aseprite --batch --script fx_smoke_cloud.lua
if %errorlevel% equ 0 (
    echo ✓ Smoke cloud animation created
) else (
    echo ✗ Failed to create smoke cloud animation
)

echo.
echo FX Animation Creation Complete!
echo.
echo Created animations:
echo - fx_impact_sparks.aseprite (6 frames, 100ms each)
echo - fx_blood_splatter.aseprite (5 frames, 150ms each)
echo - fx_magic_sparkle.aseprite (8 frames, 80ms each)
echo - fx_smoke_cloud.aseprite (6 frames, 200ms each)
echo.
echo You can now import these into your game or export them as sprite sheets.
pause
