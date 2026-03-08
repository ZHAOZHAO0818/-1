import http.server
import socketserver
import os

PORT = 8088

# 设置当前目录为工作目录
base_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(base_dir)

# 基本的HTTP处理器
class SimpleHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        super().end_headers()

# 检查sucai文件夹
print(f"当前目录: {os.getcwd()}")
print(f"检查sucai文件夹是否存在: {os.path.exists('sucai')}")
if os.path.exists('sucai'):
    print(f"sucai文件夹内容: {os.listdir('sucai')}")
else:
    print("sucai文件夹不存在！")

# 启动简单的HTTP服务器
print(f"\n启动服务器在端口 {PORT}...")
print(f"访问地址: http://localhost:{PORT}")
print(f"访问sucai资源: http://localhost:{PORT}/sucai/")

httpd = socketserver.TCPServer(("", PORT), SimpleHandler)
try:
    httpd.serve_forever()
except KeyboardInterrupt:
    print("\n服务器已停止")
    httpd.server_close()
