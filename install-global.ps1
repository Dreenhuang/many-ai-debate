# 多AI讨论Skill - 全局安装脚本 (PowerShell)
# 支持Windows、Mac、Linux

$ErrorActionPreference = "Stop"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  多AI讨论Skill - 全局安装工具" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# 检查Node.js
Write-Host "[1/6] 检查Node.js环境..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "[OK] 检测到Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[错误] 未检测到Node.js，请先安装Node.js 18+" -ForegroundColor Red
    Write-Host "下载地址: https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "按回车键退出"
    exit 1
}
Write-Host ""

# 检查当前目录
Write-Host "[2/6] 检查项目文件..." -ForegroundColor Yellow
if (-not (Test-Path "package.json")) {
    Write-Host "[错误] 未找到package.json，请确保在项目根目录运行此脚本" -ForegroundColor Red
    Read-Host "按回车键退出"
    exit 1
}
Write-Host "[OK] 项目文件检查通过" -ForegroundColor Green
Write-Host ""

# 安装依赖
Write-Host "[3/6] 安装项目依赖..." -ForegroundColor Yellow
try {
    npm install
    Write-Host "[OK] 依赖安装完成" -ForegroundColor Green
} catch {
    Write-Host "[错误] 依赖安装失败: $_" -ForegroundColor Red
    Read-Host "按回车键退出"
    exit 1
}
Write-Host ""

# 全局安装
Write-Host "[4/6] 执行全局安装..." -ForegroundColor Yellow
try {
    npm install -g .
    Write-Host "[OK] 全局安装完成" -ForegroundColor Green
} catch {
    Write-Host "[警告] npm全局安装失败，尝试替代方案..." -ForegroundColor Yellow
    
    # 获取项目路径
    $projectPath = Get-Location
    $binPath = Join-Path $projectPath "bin"
    
    # 创建全局命令目录
    $globalCmdDir = "$env:LOCALAPPDATA\many-ai-debate-skill"
    if (-not (Test-Path $globalCmdDir)) {
        New-Item -ItemType Directory -Path $globalCmdDir -Force | Out-Null
    }
    
    # 复制项目文件
    Write-Host "[5/6] 复制项目文件到全局目录..." -ForegroundColor Yellow
    Copy-Item -Path "$projectPath\*" -Destination $globalCmdDir -Recurse -Force
    Write-Host "[OK] 文件复制完成" -ForegroundColor Green
    
    # 添加到PATH
    Write-Host "[6/6] 配置环境变量..." -ForegroundColor Yellow
    $currentPath = [Environment]::GetEnvironmentVariable("PATH", "User")
    if (-not $currentPath.Contains($binPath)) {
        [Environment]::SetEnvironmentVariable("PATH", "$currentPath;$binPath", "User")
        Write-Host "[OK] 用户环境变量配置完成" -ForegroundColor Green
    } else {
        Write-Host "[OK] 环境变量已存在" -ForegroundColor Green
    }
}
Write-Host ""

# 验证安装
Write-Host "[7/6] 验证安装..." -ForegroundColor Yellow
try {
    $version = many-ai-debate --version
    Write-Host "[OK] 命令验证通过: $version" -ForegroundColor Green
} catch {
    Write-Host "[警告] 命令验证失败，可能需要重启终端" -ForegroundColor Yellow
}
Write-Host ""

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  安装完成！" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "使用方法:" -ForegroundColor Yellow
Write-Host "  many-ai-debate    - 启动交互式CLI" -ForegroundColor White
Write-Host "  debate-skill      - 同上（别名）" -ForegroundColor White
Write-Host "  maid              - 同上（简写）" -ForegroundColor White
Write-Host ""
Write-Host "在Agent中使用:" -ForegroundColor Yellow
Write-Host "  import { MultiAIDebateSkill } from 'many-ai-debate-skill';" -ForegroundColor White
Write-Host ""
Write-Host "在WorkBuddy/OpenClaw中使用:" -ForegroundColor Yellow
Write-Host "  直接调用 many-ai-debate 命令即可" -ForegroundColor White
Write-Host ""

Read-Host "按回车键退出"
