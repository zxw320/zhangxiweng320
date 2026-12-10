@echo off
rem 姓名：张曦文 | 学号：24002120320
rem 时间：2026-12-09 | 大模型：GLM-5.3-Flash
rem 说明：启动后端服务（端口 8320）
chcp 65001 >nul
cd /d %~dp0backend
echo 正在启动后端服务，请稍候...
node server.js
pause
