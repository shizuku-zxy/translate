@echo off
chcp 65001 >nul
title 快捷翻译
cd /d "%~dp0"

set ELECTRON_RUN_AS_NODE=

if not exist "node_modules" (
    echo [首次运行] 正在安装依赖(需联网,可能需要几分钟)...
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        echo 依赖安装失败,请检查网络后重新双击本文件
        pause
        exit /b 1
    )
)

if not exist "out\main\index.js" (
    echo [首次运行] 正在构建程序...
    call npm run build
    if errorlevel 1 (
        echo 构建失败,请检查上方错误信息
        pause
        exit /b 1
    )
)

echo 启动中... 悬浮窗会出现在屏幕右上角
echo 关闭窗口后可从系统托盘图标重新打开;托盘菜单可正常退出
set "LOG=%~dp0last-run.log"
node_modules\electron\dist\electron.exe . --user-data-dir="%~dp0.userdata" --disable-gpu-shader-disk-cache >"%LOG%" 2>&1
set "CODE=%ERRORLEVEL%"
if not "%CODE%"=="0" (
    echo 程序异常退出(退出码 %CODE%^),最近日志如下:
    powershell -NoProfile -Command "Get-Content -Tail 15 -LiteralPath '%LOG%'"
    pause
)
