@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo 正在启动「名字生成器」局域网版本...
echo 启动后，窗口里会显示手机访问地址。
echo 手机和电脑必须连接同一个 Wi-Fi。
echo.
if not exist node_modules (
  npm install
)
npm start
pause
