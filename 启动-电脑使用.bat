@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo 正在启动「名字生成器」...
echo 第一次运行会自动安装依赖，请稍等。
echo.
if not exist node_modules (
  npm install
)
npm start
pause
