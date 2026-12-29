@echo off
setlocal
pushd "%~dp0" || exit /b 1
where.exe py >nul 2>&1
if errorlevel 1 (
    python preview.py --open %*
) else (
    py -3 preview.py --open %*
)
set "result=%errorlevel%"
if not "%result%"=="0" (
    echo WOG requires Python 3. If port 5490 is busy, try start-wog.cmd --port 5501
    pause
)
popd
exit /b %result%
