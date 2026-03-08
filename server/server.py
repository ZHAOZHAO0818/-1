from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from werkzeug.security import check_password_hash, generate_password_hash

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "server" / "data"
USERS_FILE = DATA_DIR / "users.json"
POSTS_FILE = DATA_DIR / "posts.json"

app = Flask(__name__, static_folder=str(BASE_DIR), static_url_path="")


def init_data_files() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not USERS_FILE.exists():
        USERS_FILE.write_text("{}", encoding="utf-8")
    if not POSTS_FILE.exists():
        POSTS_FILE.write_text("{}", encoding="utf-8")


def _load_json(path: Path) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return {}


def _save_json(path: Path, data: dict) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def get_users() -> dict:
    return _load_json(USERS_FILE)


def save_users(users: dict) -> None:
    _save_json(USERS_FILE, users)


def get_posts() -> dict:
    return _load_json(POSTS_FILE)


def save_posts(posts: dict) -> None:
    _save_json(POSTS_FILE, posts)


@app.post("/api/register")
def register():
    data = request.get_json(silent=True) or {}
    username = str(data.get("username", "")).strip()
    password = str(data.get("password", ""))
    email = str(data.get("email", "")).strip().lower()

    if not username or not password or not email:
        return jsonify({"status": "error", "message": "Missing required fields"}), 400
    if len(username) < 2 or len(username) > 32:
        return jsonify({"status": "error", "message": "Username length must be between 2 and 32"}), 400
    if len(password) < 6:
        return jsonify({"status": "error", "message": "Password must be at least 6 characters"}), 400
    if "@" not in email:
        return jsonify({"status": "error", "message": "Invalid email format"}), 400

    users = get_users()
    if username in users:
        return jsonify({"status": "error", "message": "Missing required fields"}), 400

    users[username] = {
        "password_hash": generate_password_hash(password),
        "email": email,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    save_users(users)
    return jsonify({"status": "success", "message": "Register successful"})


@app.post("/api/login")
def login():
    data = request.get_json(silent=True) or {}
    username = str(data.get("username", "")).strip()
    password = str(data.get("password", ""))

    if not username or not password:
        return jsonify({"status": "error", "message": "Missing required fields"}), 400

    users = get_users()
    user = users.get(username)
    if not user:
        return jsonify({"status": "error", "message": "Invalid username or password"}), 401

    password_hash = user.get("password_hash")
    if password_hash:
        ok = check_password_hash(password_hash, password)
    else:
        ok = user.get("password") == password
        if ok:
            user["password_hash"] = generate_password_hash(password)
            user.pop("password", None)
            users[username] = user
            save_users(users)

    if not ok:
        return jsonify({"status": "error", "message": "Invalid username or password"}), 401

    return jsonify({
        "status": "success",
        "message": "Login successful",
        "user": {"username": username, "email": user.get("email", "")},
    })


@app.get("/api/posts")
def get_post_list():
    posts = get_posts()
    post_list = [
        {
            "id": post_id,
            "title": post.get("title", ""),
            "content": post.get("content", ""),
            "author": post.get("author", ""),
            "created_at": post.get("created_at", ""),
            "category": post.get("category", "general"),
            "likes": int(post.get("likes", 0)),
            "comments": post.get("comments", []),
        }
        for post_id, post in posts.items()
    ]
    post_list.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return jsonify({"status": "success", "data": post_list})


@app.post("/api/posts")
def create_post():
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    content = str(data.get("content", "")).strip()
    author = str(data.get("author", "")).strip()
    category = str(data.get("category", "general")).strip() or "general"

    if not title or not content or not author:
        return jsonify({"status": "error", "message": "Missing required fields"}), 400
    if len(title) > 120:
        return jsonify({"status": "error", "message": "Title too long"}), 400

    posts = get_posts()
    post_id = f"post_{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S%f')}"
    posts[post_id] = {
        "title": title,
        "content": content,
        "author": author,
        "category": category,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "likes": 0,
        "comments": [],
    }
    save_posts(posts)
    return jsonify({"status": "success", "message": "Post created", "post_id": post_id})


@app.get("/api/posts/<post_id>")
def get_single_post(post_id: str):
    posts = get_posts()
    post = posts.get(post_id)
    if not post:
        return jsonify({"status": "error", "message": "Post not found"}), 404
    return jsonify({"status": "success", "data": post})


@app.post("/api/posts/<post_id>/comment")
def add_comment(post_id: str):
    data = request.get_json(silent=True) or {}
    author = str(data.get("author", "")).strip()
    content = str(data.get("content", "")).strip()

    if not author or not content:
        return jsonify({"status": "error", "message": "Missing required fields"}), 400

    posts = get_posts()
    if post_id not in posts:
        return jsonify({"status": "error", "message": "Post not found"}), 404

    comment = {
        "id": f"comment_{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S%f')}",
        "author": author,
        "content": content,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    posts[post_id].setdefault("comments", []).append(comment)
    save_posts(posts)
    return jsonify({"status": "success", "message": "Comment added"})


@app.get("/")
def index():
    return send_from_directory(BASE_DIR, "index.html")


@app.get("/<path:path>")
def serve_static(path: str):
    return send_from_directory(BASE_DIR, path)


if __name__ == "__main__":
    init_data_files()
    print("Server started: http://localhost:5000")
    app.run(host="0.0.0.0", port=5000, debug=True)
