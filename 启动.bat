@echo off
title 快捷翻译
cd /d "%~dp0"

set ELECTRON_RUN_AS_NODE=

if not exist "node_modules" (
    echo 首次运行，正在安装依赖...
    call npm install
    if errorlevel 1 (
        echo 安装失败
        pause
        exit /b 1
    )
)

echo 启动中... 悬浮窗会出现在屏幕右上角
echo.
node_modules\electron\dist\electron.exe . --user-data-dir="%~dp0.userdata" --disable-gpu-shader-disk-cache 2>nul
if errorlevel 1 (
    echo 启动失败，请检查上方错误信息
    pause
)
