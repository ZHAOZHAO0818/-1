/* Migrated from inline scripts in frontend/pages/forum.html */

document.addEventListener("DOMContentLoaded", function () {
    const categoryItems = document.querySelectorAll(".category-item");
    const forumPosts = document.querySelectorAll(".forum-post");

    // 为帖子添加标签数据属性
    forumPosts.forEach((post, index) => {
        // 根据索引分配不同标签
        const tags = ["吐槽区域", "学生互动", "主要研究", "支线研究"];
        const randomTag = tags[index % tags.length];
        post.setAttribute("data-tag", randomTag);
    });

    categoryItems.forEach((item) => {
        item.addEventListener("click", function (e) {
            e.preventDefault();
            const selectedTag = this.getAttribute("data-tag");

            // 根据选中的标签筛选帖子
            forumPosts.forEach((post) => {
                const postTag = post.getAttribute("data-tag");
                if (postTag === selectedTag) {
                    post.style.display = "block";
                } else {
                    post.style.display = "none";
                }
            });

            // 高亮当前选中的分类项
            categoryItems.forEach((cat) =>
                cat.classList.remove("bg-royal-gold/10"),
            );
            this.classList.add("bg-royal-gold/10");
        });
    });
});

// 获取Canvas元素和上下文
const canvas = document.getElementById("starfield");
const ctx = canvas.getContext("2d");

// 设置Canvas尺寸为窗口大小
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

// 初始化时调整Canvas尺寸
resizeCanvas();

// 窗口大小改变时重新调整Canvas尺寸
window.addEventListener("resize", resizeCanvas);

// 星星类
class Star {
    constructor() {
        this.reset();
    }

    // 重置星星位置和属性
    reset() {
        // 3D空间中的位置 (x, y, z)
        this.x = Math.random() * 800 - 400; // -400 到 400
        this.y = Math.random() * 800 - 400; // -400 到 400
        this.z = Math.random() * 400 + 100; // 100 到 500

        // 初始颜色和亮度
        this.brightness = Math.random() * 0.4 + 0.1; // 0.1 到 0.5

        // 根据z轴位置设置初始大小
        this.size = this.getSize();

        // 保存初始位置用于拖尾效果
        this.previousPositions = [];
        // 星星类型：true为四角星，false为圆形星
        this.isFourPointed = Math.random() < 0.3; // 30%概率为四角星
    }

    // 根据z轴位置计算星星大小
    getSize() {
        // 越远的星星看起来越小
        // 增大星星尺寸
        return Math.max(0.2, 2.5 - this.z / 100);
    }

    // 更新星星位置
    update(speed, mouseX, mouseY, mouseControl) {
        // 保存当前位置用于拖尾效果
        this.previousPositions.push({
            x: this.x,
            y: this.y,
            z: this.z,
        });

        // 限制拖尾长度
        if (this.previousPositions.length > 5) {
            this.previousPositions.shift();
        }

        // 根据鼠标位置调整星星移动方向（视角控制）
        if (mouseControl) {
            // 减小鼠标影响，使控制更自然
            const dx = mouseX * 0.0005;
            const dy = mouseY * 0.0005;
            this.x += dx * (speed * 2);
            this.y += dy * (speed * 2);
        }

        // 向观察者移动（z轴减小）
        this.z -= speed;

        // 当星星过于接近观察者时重置位置
        if (this.z < 1) {
            this.reset();
        }

        // 更新星星大小
        this.size = this.getSize();

        // 更新亮度（越近越亮）
        this.brightness = Math.min(1, 0.2 + (1 - this.z / 500));
    }

    // 绘制四角星星
    drawFourPointedStar(ctx, x, y, size, brightness) {
        // 设置固定的星星颜色（皇族金色主题）
        const color1 = "rgba(255, 215, 0, ";
        const color2 = "rgba(218, 165, 32, ";

        // 创建渐变
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 2);
        gradient.addColorStop(0, color1 + brightness + ")");
        gradient.addColorStop(1, color2 + brightness * 0.4 + ")");

        ctx.fillStyle = gradient;
        ctx.beginPath();

        // 绘制四角星
        const outerSize = size * 1.5;
        const innerSize = size * 0.5;

        // 绘制八个点（四个外角，四个内角）
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            const currentSize = i % 2 === 0 ? outerSize : innerSize;
            const pointX = x + Math.cos(angle) * currentSize;
            const pointY = y + Math.sin(angle) * currentSize;

            if (i === 0) {
                ctx.moveTo(pointX, pointY);
            } else {
                ctx.lineTo(pointX, pointY);
            }
        }

        ctx.closePath();
        ctx.fill();
    }

    // 绘制星星
    draw(ctx, showTrails) {
        // 透视投影：将3D坐标转换为2D屏幕坐标
        const scale = 300 / this.z;
        const x2d = this.x * scale + canvas.width / 2;
        const y2d = this.y * scale + canvas.height / 2;

        // 绘制拖尾效果
        if (showTrails && this.previousPositions.length > 1) {
            ctx.beginPath();
            ctx.moveTo(x2d, y2d);

            // 绘制拖尾
            for (let i = 0; i < this.previousPositions.length; i++) {
                const pos = this.previousPositions[i];
                const trailScale = 300 / pos.z;
                const trailX = pos.x * trailScale + canvas.width / 2;
                const trailY = pos.y * trailScale + canvas.height / 2;

                ctx.lineTo(trailX, trailY);
            }

            // 设置拖尾样式，使用固定的金色主题颜色
            const trailColor = "rgba(218, 165, 32, ";
            ctx.strokeStyle = trailColor + this.brightness * 0.3 + ")";
            ctx.lineWidth = this.size * 0.3;
            ctx.stroke();
        }

        // 根据星星类型绘制不同形状
        if (this.isFourPointed) {
            // 绘制四角星
            this.drawFourPointedStar(ctx, x2d, y2d, this.size, this.brightness);
        } else {
            // 绘制圆形星星
            ctx.beginPath();
            ctx.arc(x2d, y2d, this.size, 0, Math.PI * 2);

            // 创建渐变效果，设置固定的星星颜色（皇族金色主题）
            const color1 = "rgba(255, 215, 0, ";
            const color2 = "rgba(218, 165, 32, ";

            const gradient = ctx.createRadialGradient(
                x2d,
                y2d,
                0,
                x2d,
                y2d,
                this.size,
            );
            gradient.addColorStop(0, color1 + this.brightness + ")");
            gradient.addColorStop(1, color2 + this.brightness * 0.4 + ")");

            ctx.fillStyle = gradient;
            ctx.fill();
        }
    }
}

// 星空场景类
class Starfield {
    constructor() {
        this.stars = [];
        this.speed = 0.2; // 进一步降低速度
        this.density = 500; // 大幅减少星星数量以提高性能
        this.showTrails = true;
        this.mouseControl = true;
        this.mouseX = 0;
        this.mouseY = 0;
        this.lastTime = 0;
        this.animationId = null;

        // 初始化星空
        this.init();

        // 添加事件监听器
        this.addEventListeners();
    }

    // 初始化星空
    init() {
        // 清空现有星星
        this.stars = [];

        // 创建新星星
        for (let i = 0; i < this.density; i++) {
            this.stars.push(new Star());
        }
    }

    // 添加事件监听器
    addEventListeners() {
        // 鼠标移动事件
        document.addEventListener("mousemove", (e) => {
            // 将鼠标位置转换为相对于画布中心的坐标
            this.mouseX = e.clientX - canvas.width / 2;
            this.mouseY = e.clientY - canvas.height / 2;
        });

        // 点击事件重置视图
        document.addEventListener("click", () => {
            this.mouseX = 0;
            this.mouseY = 0;
        });
    }

    // 更新星空
    update(time) {
        // 计算时间差，确保动画速度一致
        const deltaTime = time - this.lastTime;
        this.lastTime = time;

        // 限制速度，避免过快
        const effectiveSpeed = this.speed * (deltaTime / 16);

        // 更新所有星星
        for (const star of this.stars) {
            star.update(
                effectiveSpeed,
                this.mouseX,
                this.mouseY,
                this.mouseControl,
            );
        }
    }

    // 绘制星空
    draw() {
        // 清除画布但保持透明背景
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 绘制所有星星
        for (const star of this.stars) {
            star.draw(ctx, this.showTrails);
        }
    }

    // 动画循环
    animate(time) {
        this.update(time);
        this.draw();
        this.animationId = requestAnimationFrame(this.animate.bind(this));
    }

    // 开始动画
    start() {
        this.stop();
        this.lastTime = performance.now();
        this.animationId = requestAnimationFrame(this.animate.bind(this));
    }

    // 停止动画
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
}

// 初始化星空 - 使用全局变量以便主题切换时可以访问
window.starfield = new Starfield();
window.starfield.start();

// 登录系统相关功能
document.addEventListener("DOMContentLoaded", function () {
    // 登录模态框控制
    const loginModal = document.getElementById("login-modal");
    const registerModal = document.getElementById("register-modal");
    const avatarModal = document.getElementById("avatar-modal");
    const createPostModal = document.getElementById("create-post-modal");

    // 显示登录模态框
    document.getElementById("login-btn").addEventListener("click", function () {
        showModal(loginModal);
    });

    // 显示注册模态框
    document
        .getElementById("register-btn")
        .addEventListener("click", function () {
            showModal(registerModal);
        });

    // 跳转到个人页面
    document
        .getElementById("user-avatar")
        .addEventListener("click", function () {
            window.location.href = "user_profile.html";
        });

    // 在用户名旁边添加设置按钮用于修改头像
    const userInfoDiv =
        document.getElementById("username-display").parentElement;
    const settingsButton = document.createElement("button");
    settingsButton.id = "avatar-settings-btn";
    settingsButton.className =
        "text-xs text-gray-400 hover:text-royal-gold mr-2";
    settingsButton.innerHTML = '<i class="fas fa-cog"></i>';
    settingsButton.style.display = "inline-block";
    settingsButton.onclick = function (e) {
        e.stopPropagation(); // 阻止事件冒泡
        showModal(avatarModal);
    };
    userInfoDiv.insertBefore(settingsButton, userInfoDiv.firstChild);

    // 显示发帖模态框
    document
        .getElementById("create-post-btn")
        .addEventListener("click", function () {
            // 检查是否登录
            if (localStorage.getItem("isLoggedIn") === "true") {
                showModal(createPostModal);
            } else {
                showModal(loginModal);
                alert("请先登录后再发帖");
            }
        });

    // 关闭模态框
    const closeLogin = document.getElementById("close-login");
    const closeRegister = document.getElementById("close-register");

    if (closeLogin && loginModal) {
        closeLogin.addEventListener("click", function () {
            loginModal.classList.remove("opacity-100", "visible");
            loginModal.classList.add("opacity-0", "invisible");
            const modalContent = loginModal.querySelector("div");
            if (modalContent) {
                modalContent.classList.remove("scale-100");
                modalContent.classList.add("scale-95");
            }
            document.body.style.overflow = "auto";
        });
    }

    if (closeRegister && registerModal) {
        closeRegister.addEventListener("click", function () {
            registerModal.classList.remove("opacity-100", "visible");
            registerModal.classList.add("opacity-0", "invisible");
            const modalContent = registerModal.querySelector("div");
            if (modalContent) {
                modalContent.classList.remove("scale-100");
                modalContent.classList.add("scale-95");
            }
            document.body.style.overflow = "auto";
        });
    }

    document
        .getElementById("close-avatar")
        .addEventListener("click", function () {
            hideModal(avatarModal);
        });

    document
        .getElementById("close-create-post")
        .addEventListener("click", function () {
            hideModal(createPostModal);
        });

    // 模态框切换
    const switchToRegister = document.getElementById("switch-to-register");
    const switchToLogin = document.getElementById("switch-to-login");

    if (switchToRegister && loginModal && registerModal) {
        switchToRegister.addEventListener("click", function () {
            // 先隐藏登录模态框
            loginModal.classList.remove("opacity-100", "visible");
            loginModal.classList.add("opacity-0", "invisible");
            const loginContent = loginModal.querySelector("div");
            if (loginContent) {
                loginContent.classList.remove("scale-100");
                loginContent.classList.add("scale-95");
            }

            // 然后显示注册模态框
            setTimeout(() => {
                registerModal.classList.remove("opacity-0", "invisible");
                registerModal.classList.add("opacity-100", "visible");
                const registerContent = registerModal.querySelector("div");
                if (registerContent) {
                    registerContent.classList.remove("scale-95");
                    registerContent.classList.add("scale-100");
                }
            }, 150);
        });
    }

    if (switchToLogin && loginModal && registerModal) {
        switchToLogin.addEventListener("click", function () {
            // 先隐藏注册模态框
            registerModal.classList.remove("opacity-100", "visible");
            registerModal.classList.add("opacity-0", "invisible");
            const registerContent = registerModal.querySelector("div");
            if (registerContent) {
                registerContent.classList.remove("scale-100");
                registerContent.classList.add("scale-95");
            }

            // 然后显示登录模态框
            setTimeout(() => {
                loginModal.classList.remove("opacity-0", "invisible");
                loginModal.classList.add("opacity-100", "visible");
                const loginContent = loginModal.querySelector("div");
                if (loginContent) {
                    loginContent.classList.remove("scale-95");
                    loginContent.classList.add("scale-100");
                }
            }, 150);
        });
    }

    // 头像取消按钮
    document
        .getElementById("cancel-avatar")
        .addEventListener("click", function () {
            hideModal(avatarModal);
        });

    // 发帖取消按钮
    document
        .getElementById("cancel-create-post")
        .addEventListener("click", function () {
            hideModal(createPostModal);
        });

    // 登录表单提交 - 简化逻辑确保成功
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            const username = document
                .getElementById("login-username")
                .value.trim();
            const password = document.getElementById("login-password").value;
            if (!username || !password) {
                showToast("请输入用户名和密码");
                return;
            }
            try {
                const resp = await fetch("/api/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ username, password }),
                });
                const result = await resp.json();
                if (!resp.ok || result.status !== "success") {
                    showToast(result.message || "登录失败");
                    return;
                }
                localStorage.setItem("isLoggedIn", "true");
                localStorage.setItem("username", result.user.username);
                localStorage.setItem(
                    "avatar",
                    localStorage.getItem("avatar") ||
                        "../assets/images/npc_card.jpg",
                );
                updateUserInterface();
                hideModal(loginModal);
                showToast("登录成功");
            } catch {
                showToast("无法连接后端服务，请确认服务已启动");
            }
        });
    }

    const registerForm = document.getElementById("register-form");
    if (registerForm) {
        registerForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            const username = document
                .getElementById("register-username")
                .value.trim();
            const email = document
                .getElementById("register-email")
                .value.trim();
            const password = document.getElementById("register-password").value;
            const confirmPassword =
                document.getElementById("register-confirm").value ||
                document.getElementById("register-confirm-password")?.value;
            if (!username || !email || !password) {
                showToast("请完整填写注册信息");
                return;
            }
            if (password !== confirmPassword) {
                showToast("两次密码输入不一致");
                return;
            }
            if (password.length < 6) {
                showToast("密码至少 6 位");
                return;
            }
            try {
                const resp = await fetch("/api/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        username,
                        email,
                        password,
                    }),
                });
                const result = await resp.json();
                if (!resp.ok || result.status !== "success") {
                    showToast(result.message || "注册失败");
                    return;
                }
                showToast("注册成功，请登录");
                hideModal(registerModal);
                showModal(loginModal);
                document.getElementById("login-username").value = username;
            } catch {
                showToast("无法连接后端服务，请确认服务已启动");
            }
        });
    }

    document
        .getElementById("logout-btn")
        .addEventListener("click", function () {
            localStorage.setItem("isLoggedIn", "false");
            localStorage.removeItem("username");
            localStorage.removeItem("avatar");

            // 更新UI显示
            updateUserInterface();
            showToast("已退出登录");
        });

    // 头像上传
    document
        .getElementById("avatar-upload")
        .addEventListener("change", function (e) {
            // 这里只是模拟头像上传成功
            if (e.target.files.length > 0) {
                const avatarPath = "../assets/icons/badge.png"; // 模拟头像路径
                localStorage.setItem("avatar", avatarPath);
                document.getElementById("user-avatar").src = avatarPath;
                document.getElementById("avatar-preview").src = avatarPath;
                showToast("头像上传成功！");
            }
        });

    // 头像选项选择
    const avatarOptions = document.querySelectorAll("[data-avatar]");
    avatarOptions.forEach((option) => {
        option.addEventListener("click", function () {
            const avatarPath = this.getAttribute("data-avatar");
            document.getElementById("avatar-preview").src = avatarPath;

            // 移除所有选项的选中状态
            avatarOptions.forEach((opt) =>
                opt.classList.remove("border-royal-gold"),
            );
            avatarOptions.forEach((opt) =>
                opt.classList.add("border-transparent"),
            );

            // 添加当前选项的选中状态
            this.classList.remove("border-transparent");
            this.classList.add("border-royal-gold");
        });
    });

    // 保存头像
    document
        .getElementById("save-avatar")
        .addEventListener("click", function () {
            const newAvatar = document.getElementById("avatar-preview").src;
            localStorage.setItem("avatar", newAvatar);
            document.getElementById("user-avatar").src = newAvatar;

            hideModal(avatarModal);
            showToast("头像更新成功！");
        });

    // 发帖表单提交
    document
        .getElementById("create-post-form")
        .addEventListener("submit", async function (e) {
            e.preventDefault();
            const title = document.getElementById("post-title").value.trim();
            const category = document.getElementById("post-category").value;
            const content = document
                .getElementById("post-content")
                .value.trim();
            const author = localStorage.getItem("username");
            if (!title || !category || !content || !author) {
                showToast("请填写完整的话题信息");
                return;
            }
            try {
                const resp = await fetch("/api/posts", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        title,
                        category,
                        content,
                        author,
                    }),
                });
                const result = await resp.json();
                if (!resp.ok || result.status !== "success") {
                    showToast(result.message || "发布失败");
                    return;
                }
                hideModal(createPostModal);
                this.reset();
                await loadPosts();
                showToast("话题发布成功");
            } catch {
                showToast("无法连接后端服务，请确认服务已启动");
            }
        });

    function showModal(modal) {
        modal.classList.remove("opacity-0", "invisible");
        modal.classList.add("opacity-100", "visible");

        // 为模态框内的元素添加动画
        const modalContent = modal.querySelector("div");
        if (modalContent) {
            modalContent.classList.remove("scale-95");
            modalContent.classList.add("scale-100");
        }

        // 禁止背景滚动
        document.body.style.overflow = "hidden";
    }

    // 辅助函数：隐藏模态框
    function hideModal(modal) {
        modal.classList.remove("opacity-100", "visible");
        modal.classList.add("opacity-0", "invisible");

        // 重置模态框内的元素动画
        const modalContent = modal.querySelector("div");
        if (modalContent) {
            modalContent.classList.remove("scale-100");
            modalContent.classList.add("scale-95");
        }

        // 允许背景滚动
        document.body.style.overflow = "auto";
    }

    // 辅助函数：更新用户界面 - 兼容多种ID命名
    function updateUserInterface() {
        const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
        const username = localStorage.getItem("username");
        const avatar =
            localStorage.getItem("avatar") || "../assets/images/npc_card.jpg";
        const userSection = document.getElementById("user-area");
        const guestSection = document.getElementById("guest-area");
        if (isLoggedIn && username) {
            if (userSection) userSection.classList.remove("hidden");
            if (guestSection) guestSection.classList.add("hidden");
            const usernameDisplay = document.getElementById("username-display");
            if (usernameDisplay) usernameDisplay.textContent = username;
            const userAvatar = document.getElementById("user-avatar");
            if (userAvatar) userAvatar.src = avatar;
        } else {
            if (userSection) userSection.classList.add("hidden");
            if (guestSection) guestSection.classList.remove("hidden");
        }
    }

    function showToast(message) {
        // 检查是否已存在toast元素，如果有则移除
        const existingToast = document.querySelector(".toast-notification");
        if (existingToast) {
            existingToast.remove();
        }

        // 创建toast元素
        const toast = document.createElement("div");
        toast.className =
            "toast-notification fixed top-4 right-4 bg-royal-gold text-dark px-6 py-3 rounded-lg shadow-xl transform translate-x-full opacity-0 transition-all duration-300 z-50 font-bold";
        toast.textContent = message;
        document.body.appendChild(toast);

        // 显示toast
        setTimeout(() => {
            toast.classList.remove("translate-x-full", "opacity-0");
            toast.classList.add("translate-x-0", "opacity-100");
        }, 10);

        // 3秒后隐藏toast
        setTimeout(() => {
            toast.classList.remove("translate-x-0", "opacity-100");
            toast.classList.add("translate-x-full", "opacity-0");

            // 动画结束后移除元素
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    // 初始化用户界面
    updateUserInterface();

    // 移除主题切换相关的localStorage项

    // 确保星空特效正常运行
    if (window.starfield) {
        window.starfield.stop();
        window.starfield.start();
    }

    // 加载帖子列表的函数
    function loadPosts() {
        return fetch("/api/posts")
            .then((resp) => resp.json())
            .then((result) => {
                if (result.status !== "success") {
                    throw new Error(result.message || "加载帖子失败");
                }
                const posts = Array.isArray(result.data) ? result.data : [];
                const trendingSection = document.getElementById("trending");
                const postContainer = trendingSection?.querySelector(".grid");
                if (!postContainer) return;
                postContainer.innerHTML = "";
                posts.slice(0, 12).forEach((post) => {
                    const card = document.createElement("div");
                    card.className =
                        "bg-lightDark/70 backdrop-blur border border-royal-gold/30 rounded-xl p-6 shadow-lg card-hover forum-post";
                    card.setAttribute(
                        "data-category",
                        post.category || "general",
                    );
                    const safeTitle = String(post.title || "").replace(
                        /[<>]/g,
                        "",
                    );
                    const safeContent = String(post.content || "").replace(
                        /[<>]/g,
                        "",
                    );
                    const safeAuthor = String(post.author || "").replace(
                        /[<>]/g,
                        "",
                    );
                    const createdAt = post.created_at
                        ? new Date(post.created_at).toLocaleString()
                        : "";
                    card.innerHTML = `
                                <div class="flex items-start justify-between mb-3">
                                    <h4 class="font-bold text-white text-lg">${safeTitle}</h4>
                                    <span class="text-xs text-gray-400">${createdAt}</span>
                                </div>
                                <p class="text-gray-300 mb-4 line-clamp-3">${safeContent}</p>
                                <div class="flex items-center justify-between text-sm">
                                    <span class="text-royal-gold">${safeAuthor}</span>
                                    <span class="text-gray-400">${post.category || "general"}</span>
                                </div>
                            `;
                    postContainer.appendChild(card);
                });
            })
            .catch(() => {
                showToast("加载帖子失败，请检查后端是否启动");
            });
    }

    // 页面加载时加载帖子
    loadPosts();

    // 添加滚动效果
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", function (e) {
            e.preventDefault();

            const targetId = this.getAttribute("href").substring(1);
            if (targetId) {
                const targetElement =
                    document.getElementById(targetId) ||
                    document.querySelector(`.${targetId}`);
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 80, // 考虑导航栏高度
                        behavior: "smooth",
                    });
                }
            }
        });
    });

    // 搜索功能实现
    const searchInput = document.querySelector('input[type="search"]');
    const searchButton = document.querySelector(".search-button");

    function performSearch(query) {
        if (!query.trim()) {
            // 如果搜索框为空，显示所有帖子
            document.querySelectorAll(".forum-post").forEach((post) => {
                post.style.display = "block";
            });
            return;
        }

        query = query.toLowerCase();
        let hasResults = false;

        // 搜索帖子标题和内容
        document.querySelectorAll(".forum-post").forEach((post) => {
            const title =
                post.querySelector("h5, h3")?.textContent.toLowerCase() || "";
            const content =
                post.querySelector("p")?.textContent.toLowerCase() || "";
            const author =
                post
                    .querySelector("h4, .font-semibold")
                    ?.textContent.toLowerCase() || "";
            const category =
                post.getAttribute("data-category")?.toLowerCase() || "";

            // 检查是否匹配
            const isMatch =
                title.includes(query) ||
                content.includes(query) ||
                author.includes(query) ||
                category.includes(query);

            post.style.display = isMatch ? "block" : "none";
            if (isMatch) hasResults = true;
        });

        // 显示/隐藏无结果提示
        // reuse trendingSection
        const noResultsMessage = document.createElement("div");
        noResultsMessage.className =
            "no-results-message text-center py-8 text-gray-400";
        noResultsMessage.innerHTML = `<i class="fas fa-search-minus mr-2"></i>未找到与"${query}"相关的内容`;

        // 移除旧的提示信息
        const existingMessage = trendingSection.querySelector(
            ".no-results-message",
        );
        if (existingMessage) {
            trendingSection.removeChild(existingMessage);
        }

        // 添加新的提示信息（如果没有结果）
        if (!hasResults) {
            trendingSection.appendChild(noResultsMessage);
        }
    }

    // 搜索按钮点击事件
    if (searchButton) {
        searchButton.addEventListener("click", function () {
            const query = searchInput?.value || "";
            performSearch(query);
        });
    }

    // 回车键搜索
    if (searchInput) {
        searchInput.addEventListener("keypress", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                performSearch(this.value);
            }
        });

        // 搜索框清空时恢复显示所有帖子
        searchInput.addEventListener("input", function () {
            if (!this.value.trim()) {
                document.querySelectorAll(".forum-post").forEach((post) => {
                    post.style.display = "block";
                });

                // 移除无结果提示
                const existingMessage = document.querySelector(
                    ".no-results-message",
                );
                if (existingMessage) {
                    existingMessage.remove();
                }
            }
        });
    }

    // 分类筛选功能
    const categoryItems = document.querySelectorAll(".category-item");
    const forumPosts = document.querySelectorAll(".forum-post");

    if (categoryItems.length > 0 && forumPosts.length > 0) {
        categoryItems.forEach((item) => {
            item.addEventListener("click", function (e) {
                e.preventDefault();

                // 移除所有分类项的活跃状态
                categoryItems.forEach((cat) =>
                    cat.classList.remove(
                        "bg-royal-gold/10",
                        "border-l-4",
                        "border-royal-gold",
                    ),
                );

                // 添加当前分类项的活跃状态
                this.classList.add(
                    "bg-royal-gold/10",
                    "border-l-4",
                    "border-royal-gold",
                );

                const selectedCategory = this.getAttribute("data-category");

                // 滚动到热门讨论区域
                const trendingSection = document.getElementById("trending");
                if (trendingSection) {
                    window.scrollTo({
                        top: trendingSection.offsetTop - 80,
                        behavior: "smooth",
                    });
                }

                // 创建分类映射关系，用于匹配不同分类名称
                const categoryMapping = {
                    魔法理论研究: ["魔法研究", "理论"],
                    咒语与魔法实践: ["咒语", "实践"],
                    魔药学交流: ["魔药"],
                    神奇动物研究: ["动物"],
                    学习心得分享: ["学习心得", "经验交流"],
                };

                // 获取当前分类对应的匹配关键词
                const keywords = categoryMapping[selectedCategory] || [];

                // 添加加载提示
                const loadingIndicator = document.createElement("div");
                loadingIndicator.className = "text-center py-8 text-royal-gold";
                loadingIndicator.innerHTML =
                    '<i class="fas fa-spinner fa-spin mr-2"></i>正在加载分类内容...';

                // 保存热门讨论的标题，以便稍后恢复
                const trendingTitle = trendingSection.querySelector("h3");
                const originalTitle = trendingTitle.textContent;

                // 临时替换为加载状态
                trendingTitle.textContent = `正在查看: ${selectedCategory}`;

                // 隐藏所有帖子并添加动画效果
                forumPosts.forEach((post, index) => {
                    setTimeout(() => {
                        post.style.opacity = "0";
                        post.style.transform = "translateY(20px)";
                        post.style.transition =
                            "opacity 0.3s ease, transform 0.3s ease";
                    }, index * 30);
                });

                // 延迟后执行筛选逻辑
                setTimeout(() => {
                    // 根据关键词筛选帖子
                    let hasVisiblePosts = false;

                    forumPosts.forEach((post) => {
                        const postCategory = post.getAttribute("data-category");

                        // 检查帖子分类是否包含任何匹配关键词
                        const isMatch = keywords.some(
                            (keyword) =>
                                postCategory && postCategory.includes(keyword),
                        );

                        // 显示匹配的帖子，隐藏不匹配的
                        if (isMatch) {
                            post.style.display = "block";
                            hasVisiblePosts = true;
                        } else {
                            post.style.display = "none";
                        }
                    });

                    // 如果没有匹配的帖子，显示提示信息
                    const noPostsMessage =
                        trendingSection.querySelector(".no-posts-message");
                    if (!hasVisiblePosts && !noPostsMessage) {
                        const message = document.createElement("div");
                        message.className =
                            "no-posts-message text-center py-8 text-gray-400";
                        message.innerHTML = `<i class="fas fa-search-minus mr-2"></i>该分类下暂无讨论内容`;
                        trendingSection.appendChild(message);
                    } else if (hasVisiblePosts && noPostsMessage) {
                        noPostsMessage.remove();
                    }

                    // 恢复标题
                    trendingTitle.textContent = originalTitle;

                    // 为可见的帖子添加入场动画
                    const visiblePosts = trendingSection.querySelectorAll(
                        '.forum-post[style*="display: block"]',
                    );
                    visiblePosts.forEach((post, index) => {
                        setTimeout(() => {
                            post.style.opacity = "1";
                            post.style.transform = "translateY(0)";
                        }, index * 50);
                    });
                }, 300);

                // 高亮显示分类标题
                const categoriesSection = document.getElementById("categories");
                if (categoriesSection) {
                    const categoriesTitle =
                        categoriesSection.querySelector("h3");
                    if (categoriesTitle) {
                        categoriesTitle.classList.add("text-xl");
                        categoriesTitle.classList.add("text-royal-gold");
                        setTimeout(() => {
                            categoriesTitle.classList.remove("text-xl");
                            categoriesTitle.classList.remove("text-royal-gold");
                        }, 500);
                    }
                }

                // 添加查看全部按钮
                let viewAllButton =
                    trendingSection.querySelector(".view-all-button");
                if (!viewAllButton) {
                    viewAllButton = document.createElement("button");
                    viewAllButton.className =
                        "view-all-button btn btn-outline-royal-gold mt-6 mb-4 float-right";
                    viewAllButton.innerHTML =
                        '<i class="fas fa-list-ul mr-2"></i>查看全部讨论';

                    // 插入到热门讨论标题下方
                    const firstChild = trendingSection.firstElementChild;
                    trendingSection.insertBefore(
                        viewAllButton,
                        firstChild.nextElementSibling,
                    );

                    // 添加点击事件
                    viewAllButton.addEventListener("click", function () {
                        // 移除所有分类项的活跃状态
                        categoryItems.forEach((item) => {
                            item.classList.remove("active");
                        });

                        // 隐藏查看全部按钮
                        viewAllButton.style.display = "none";

                        // 显示所有帖子并添加动画效果
                        forumPosts.forEach((post) => {
                            post.style.display = "block";
                        });

                        // 动画效果
                        forumPosts.forEach((post, index) => {
                            setTimeout(() => {
                                post.style.opacity = "0";
                                post.style.transform = "translateY(20px)";

                                setTimeout(() => {
                                    post.style.opacity = "1";
                                    post.style.transform = "translateY(0)";
                                }, 150);
                            }, index * 50);
                        });

                        // 移除无内容提示
                        const noPostsMessage =
                            trendingSection.querySelector(".no-posts-message");
                        if (noPostsMessage) {
                            noPostsMessage.remove();
                        }

                        // 更新标题
                        trendingTitle.textContent = originalTitle;
                    });
                } else {
                    // 如果已经存在，确保它显示
                    viewAllButton.style.display = "block";
                }
            });
        });
    }
});
