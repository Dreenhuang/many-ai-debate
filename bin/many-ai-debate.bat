@echo off
chcp 65001 >nul
node "%~dp0..\src\cli\index.js" %*
