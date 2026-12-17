@echo off
set "PYTHONUTF8=1"
cd /d "%~dp0"
for %%P in ("%LocalAppData%\Programs\Python\Python314\python.exe" "%LocalAppData%\Python\pythoncore-3.14-64\python.exe" "%LocalAppData%\Programs\Python\Python313\python.exe" "%LocalAppData%\Programs\Python\Python312\python.exe" "%LocalAppData%\Programs\Python\Python311\python.exe") do (
  if exist "%%~P" (
    "%%~P" app.py --open
    goto finish
  )
)
py -3 -V >nul 2>&1
if errorlevel 1 (python app.py --open) else (py -3 app.py --open)
:finish
if errorlevel 1 pause
