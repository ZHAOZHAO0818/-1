import http.server
import socketserver
import os
import urllib.parse

PORT = 8080

# 设置工作目录为当前目录
current_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(current_dir)

# 检查sucai文件夹是否存在
if os.path.exists('sucai') and os.path.isdir('sucai'):
    print(f"sucai文件夹存在于: {os.path.join(current_dir, 'sucai')}")
    print(f"sucai文件夹内容: {os.listdir('sucai')}")
else:
    print("警告: sucai文件夹不存在或无法访问")

# 创建增强的自定义处理器来正确处理静态资源
class EnhancedHandler(http.server.SimpleHTTPRequestHandler):
    # 重写日志方法，输出更详细的访问信息
    def log_request(self, code='-', size='-'):
        path = self.path
        # 特别标记对sucai文件夹的访问
        if 'sucai' in path.lower():
            print(f"[SUCAI ACCESS] {self.client_address[0]} - {path} - 状态码: {code}")
        super().log_request(code, size)
    
    def end_headers(self):
        # 设置字符编码
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        # 允许跨域访问
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()
    
    def do_GET(self):
        # 解码URL路径，确保中文路径能正确处理
        self.path = urllib.parse.unquote(self.path)
        # 特别处理sucai文件夹的访问
        if self.path.startswith('/sucai/'):
            print(f"处理sucai资源请求: {self.path}")
        super().do_GET()

# 使用with语句确保服务器正确关闭
try:
    with socketserver.TCPServer(("", PORT), EnhancedHandler) as httpd:
        print(f"\n=== 静态文件服务器启动 ===")
        print(f"服务器地址: http://localhost:{PORT}")
        print(f"根目录: {os.getcwd()}")
        print(f"sucai文件夹路径: {os.path.join(current_dir, 'sucai')}")
        print("\n服务器已启动，按 Ctrl+C 停止...")
        print("\n访问示例:")
        print(f"  - 首页: http://localhost:{PORT}/index.html")
        print(f"  - 论坛: http://localhost:{PORT}/论坛.html")
        print(f"  - sucai资源示例: http://localhost:{PORT}/sucai/人模.png")
        print(f"  - sucai资源示例: http://localhost:{PORT}/sucai/徽章.png")
        print("\n")
        
        # 测试sucai文件夹中的文件是否可以访问
        print("可用的sucai资源列表:")
        if os.path.exists('sucai'):
            for file in os.listdir('sucai'):
                file_path = os.path.join('sucai', file)
                if os.path.isfile(file_path):
                    print(f"  - http://localhost:{PORT}/sucai/{file}")
        else:
            print("  - 无法访问sucai文件夹")
        
        httpd.serve_forever()
except KeyboardInterrupt:
    print("\n\n服务器已停止")
except Exception as e:
    print(f"\n服务器启动失败: {str(e)}")
