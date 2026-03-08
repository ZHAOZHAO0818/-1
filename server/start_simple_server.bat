@echo off

rem 设置中文编码
chcp 65001

echo 正在启动简单HTTP服务器...
echo 当前目录: %cd%
echo 检查sucai文件夹...

if exist "sucai" (
    echo sucai文件夹存在
    echo sucai文件夹内容: 
    dir "sucai"
) else (
    echo 警告: sucai文件夹不存在！
)

echo.
echo 正在启动服务器...
echo 服务器地址: http://localhost:8090
echo 按 Ctrl+C 停止服务器

python -m http.server 8090
