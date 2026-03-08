# Python 安装指南

## 下载 Python

1. 访问 Python 官方网站：[https://www.python.org/downloads/](https://www.python.org/downloads/)
2. 点击「Download Python」按钮，下载最新的稳定版本（推荐 Python 3.11 或更高版本）
3. 确保选择与您操作系统匹配的版本（Windows）

## 安装步骤

1. 运行下载的安装程序（.exe 文件）
2. **重要：** 勾选「Add Python to PATH」选项（这是关键步骤！）
3. 点击「Install Now」开始标准安装
4. 安装完成后，点击「Close」关闭安装程序

## 验证安装

1. 打开命令提示符（CMD）或 PowerShell
2. 输入以下命令检查 Python 版本：
   ```
   python --version
   ```
3. 如果显示 Python 版本号，则安装成功

## 测试服务器

安装完成后，您可以通过以下方式启动网站服务器：

1. 打开命令提示符，导航到网站文件夹：
   ```
   cd f:\桌面\魔法学院\magic_academy_website
   ```

2. 运行内置的 Python HTTP 服务器：
   ```
   python -m http.server 8080
   ```

3. 打开浏览器，访问：[http://localhost:8080/](http://localhost:8080/)

## 常见问题解决

1. **如果看不到「Add Python to PATH」选项**：
   - 选择「Customize installation」
   - 在高级选项中勾选「Add Python to environment variables」

2. **如果命令行中无法识别 python 命令**：
   - 手动添加 Python 到环境变量
   - 通常路径是：`C:\Users\您的用户名\AppData\Local\Programs\Python\Python311`
   - 以及 `C:\Users\您的用户名\AppData\Local\Programs\Python\Python311\Scripts`

3. **安装完成后需要重启电脑**，确保环境变量生效