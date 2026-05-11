@echo off
chcp 65001 >nul
echo ==========================================
echo  多AI讨论Skill - 全局安装工具
echo ==========================================
echo.

REM 检查Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到Node.js，请先安装Node.js 18+
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

echo [1/5] 检测到Node.js版本:
node --version
echo.

REM 检查当前目录
echo [2/5] 检查项目文件...
if not exist "package.json" (
    echo [错误] 未找到package.json，请确保在项目根目录运行此脚本
    pause
    exit /b 1
)
echo [OK] 项目文件检查通过
echo.

REM 安装依赖
echo [3/5] 安装项目依赖...
call npm install
if errorlevel 1 (
    echo [错误] 依赖安装失败
    pause
    exit /b 1
)
echo [OK] 依赖安装完成
echo.

REM 全局安装
echo [4/5] 执行全局安装...
call npm install -g .
if errorlevel 1 (
    echo [错误] 全局安装失败，尝试使用本地路径...
    
    REM 创建全局命令目录
    if not exist "%LOCALAPPDATA%\many-ai-debate-skill" mkdir "%LOCALAPPDATA%\many-ai-debate-skill"
    
    REM 复制项目文件
    xcopy /E /I /Y . "%LOCALAPPDATA%\many-ai-debate-skill\" >nul
    
    REM 添加到PATH
    echo [5/5] 配置环境变量...
    setx PATH "%PATH%;%LOCALAPPDATA%\many-ai-debate-skill\bin" /M >nul 2>&1
    if errorlevel 1 (
        echo [提示] 需要管理员权限才能修改系统PATH
echo 请手动将以下路径添加到系统PATH:
        echo %LOCALAPPDATA%\many-ai-debate-skill\bin
    ) else (
        echo [OK] 环境变量配置完成
    )
) else (
    echo [OK] 全局安装完成
echo.
    
    REM 验证安装
    echo [5/5] 验证安装...
    many-ai-debate --version >nul 2>&1
    if errorlevel 1 (
        echo [警告] 命令验证失败，可能需要重启终端
    ) else (
        echo [OK] 安装验证通过
echo.
    )
)

echo ==========================================
echo  安装完成！
echo ==========================================
echo.
echo 使用方法:
echo   many-ai-debate    - 启动交互式CLI
echo   debate-skill      - 同上（别名）
echo   maid              - 同上（简写）
echo.
echo 在Agent中使用:
echo   import { MultiAIDebateSkill } from 'many-ai-debate-skill';
echo.
pause
