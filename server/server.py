from flask import Flask, request, jsonify, send_from_directory
import json
import os
from datetime import datetime

app = Flask(__name__, static_folder='.')

# 数据存储文件
USERS_FILE = 'data/users.json'
POSTS_FILE = 'data/posts.json'

# 确保数据目录存在
os.makedirs('data', exist_ok=True)

# 初始化数据文件
def init_data_files():
    if not os.path.exists(USERS_FILE):
        with open(USERS_FILE, 'w', encoding='utf-8') as f:
            json.dump({}, f, ensure_ascii=False)
    if not os.path.exists(POSTS_FILE):
        with open(POSTS_FILE, 'w', encoding='utf-8') as f:
            json.dump({}, f, ensure_ascii=False)

# 读取用户数据
def get_users():
    try:
        with open(USERS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except:
        return {}

# 保存用户数据
def save_users(users):
    with open(USERS_FILE, 'w', encoding='utf-8') as f:
        json.dump(users, f, ensure_ascii=False, indent=2)

# 读取帖子数据
def get_posts():
    try:
        with open(POSTS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except:
        return {}

# 保存帖子数据
def save_posts(posts):
    with open(POSTS_FILE, 'w', encoding='utf-8') as f:
        json.dump(posts, f, ensure_ascii=False, indent=2)

# 注册接口
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    email = data.get('email')
    
    if not username or not password or not email:
        return jsonify({'status': 'error', 'message': '缺少必要字段'}), 400
    
    users = get_users()
    
    # 检查用户名是否已存在
    if username in users:
        return jsonify({'status': 'error', 'message': '用户名已存在'}), 400
    
    # 保存新用户
    users[username] = {
        'password': password,  # 实际应用中应该加密密码
        'email': email,
        'created_at': datetime.now().isoformat()
    }
    save_users(users)
    
    return jsonify({'status': 'success', 'message': '注册成功'})

# 登录接口
@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'status': 'error', 'message': '缺少必要字段'}), 400
    
    users = get_users()
    
    # 验证用户
    if username not in users or users[username]['password'] != password:
        return jsonify({'status': 'error', 'message': '用户名或密码错误'}), 401
    
    return jsonify({
        'status': 'success', 
        'message': '登录成功',
        'user': {
            'username': username,
            'email': users[username]['email']
        }
    })

# 获取帖子列表
@app.route('/api/posts', methods=['GET'])
def get_post_list():
    posts = get_posts()
    post_list = [{
        'id': post_id,
        'title': post['title'],
        'content': post['content'],
        'author': post['author'],
        'created_at': post['created_at'],
        'category': post.get('category', 'general')
    } for post_id, post in posts.items()]
    
    # 按创建时间倒序排序
    post_list.sort(key=lambda x: x['created_at'], reverse=True)
    
    return jsonify({'status': 'success', 'data': post_list})

# 创建帖子
@app.route('/api/posts', methods=['POST'])
def create_post():
    data = request.json
    title = data.get('title')
    content = data.get('content')
    author = data.get('author')
    category = data.get('category', 'general')
    
    if not title or not content or not author:
        return jsonify({'status': 'error', 'message': '缺少必要字段'}), 400
    
    posts = get_posts()
    
    # 生成帖子ID
    post_id = f"post_{datetime.now().strftime('%Y%m%d%H%M%S')}_{len(posts) + 1}"
    
    # 保存新帖子
    posts[post_id] = {
        'title': title,
        'content': content,
        'author': author,
        'category': category,
        'created_at': datetime.now().isoformat(),
        'likes': 0,
        'comments': []
    }
    save_posts(posts)
    
    return jsonify({'status': 'success', 'message': '发帖成功', 'post_id': post_id})

# 获取单个帖子
@app.route('/api/posts/<post_id>', methods=['GET'])
def get_single_post(post_id):
    posts = get_posts()
    
    if post_id not in posts:
        return jsonify({'status': 'error', 'message': '帖子不存在'}), 404
    
    return jsonify({'status': 'success', 'data': posts[post_id]})

# 添加评论
@app.route('/api/posts/<post_id>/comment', methods=['POST'])
def add_comment(post_id):
    data = request.json
    author = data.get('author')
    content = data.get('content')
    
    if not author or not content:
        return jsonify({'status': 'error', 'message': '缺少必要字段'}), 400
    
    posts = get_posts()
    
    if post_id not in posts:
        return jsonify({'status': 'error', 'message': '帖子不存在'}), 404
    
    # 添加评论
    comment = {
        'id': f"comment_{datetime.now().strftime('%Y%m%d%H%M%S')}_{len(posts[post_id]['comments']) + 1}",
        'author': author,
        'content': content,
        'created_at': datetime.now().isoformat()
    }
    posts[post_id]['comments'].append(comment)
    save_posts(posts)
    
    return jsonify({'status': 'success', 'message': '评论成功'})

# 提供静态文件
@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

# 根路径
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

if __name__ == '__main__':
    init_data_files()
    print('服务器启动成功，访问地址: http://localhost:5000')
    print('API 接口说明:')
    print('  POST   /api/register      - 用户注册')
    print('  POST   /api/login         - 用户登录')
    print('  GET    /api/posts         - 获取帖子列表')
    print('  POST   /api/posts         - 创建帖子')
    print('  GET    /api/posts/<id>    - 获取单个帖子')
    print('  POST   /api/posts/<id>/comment - 添加评论')
    app.run(host='0.0.0.0', port=5000, debug=True)