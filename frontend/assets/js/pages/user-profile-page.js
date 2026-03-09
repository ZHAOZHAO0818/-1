/* Migrated from inline scripts in frontend/pages/user_profile.html */

document.addEventListener('DOMContentLoaded', function() {
            // 更新用户界面
            updateUserInterface();
            
            // 加载用户发布的帖子
            loadUserPosts();
            
            // 退出登录功能
            document.getElementById('logout-btn').addEventListener('click', function() {
                localStorage.setItem('isLoggedIn', 'false');
                localStorage.removeItem('username');
                localStorage.removeItem('avatar');
                updateUserInterface();
                showToast('已退出登录');
            });
            
            // 主题切换功能
            const themeToggle = document.getElementById('theme-toggle');
            const body = document.body;
            
            // 检查保存的主题设置
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'magic') {
                body.classList.remove('theme-royal');
                body.classList.add('theme-magic');
                if (themeToggle) {
                    themeToggle.textContent = '切换至皇族主题';
                }
            } else {
                body.classList.remove('theme-magic');
                body.classList.add('theme-royal');
                if (themeToggle) {
                    themeToggle.textContent = '切换至魔塔主题';
                }
            }
            
            // 主题切换事件监听
            if (themeToggle) {
                themeToggle.addEventListener('click', function() {
                    if (body.classList.contains('theme-royal')) {
                        // 切换到魔塔主题
                        body.classList.remove('theme-royal');
                        body.classList.add('theme-magic');
                        this.textContent = '切换至皇族主题';
                        localStorage.setItem('theme', 'magic');
                    } else {
                        // 切换到皇族主题
                        body.classList.remove('theme-magic');
                        body.classList.add('theme-royal');
                        this.textContent = '切换至魔塔主题';
                        localStorage.setItem('theme', 'royal');
                    }
                });
            }
            
            // 更新用户界面函数
            function updateUserInterface() {
                const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
                const username = localStorage.getItem('username');
                const avatar = localStorage.getItem('avatar');
                
                if (isLoggedIn && username) {
                    // 显示用户区域，隐藏游客区域
                    document.getElementById('user-area').classList.remove('hidden');
                    document.getElementById('guest-area').classList.add('hidden');
                    
                    // 更新用户名和头像
                    document.getElementById('username-display').textContent = username;
                    document.getElementById('profile-username').textContent = username;
                    if (avatar) {
                        document.getElementById('user-avatar').src = avatar;
                        document.getElementById('profile-avatar').src = avatar;
                    }
                } else {
                    // 显示游客区域，隐藏用户区域
                    document.getElementById('user-area').classList.add('hidden');
                    document.getElementById('guest-area').classList.remove('hidden');
                    
                    // 只显示提示，不自动跳转，让用户可以手动返回
                }
            }
            
            // 加载用户发布的帖子
            function loadUserPosts() {
                const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
                const username = localStorage.getItem('username');
                
                if (!isLoggedIn || !username) {
                    // 如果未登录，显示提示但不自动跳转
                    showToast('请先登录查看个人信息');
                    return;
                }
                
                // 从localStorage获取用户发布的帖子
                const userPosts = JSON.parse(localStorage.getItem('userPosts_' + username) || '[]');
                const postsContainer = document.getElementById('my-posts');
                const noPostsMessage = document.getElementById('no-posts-message');
                
                // 更新帖子数量
                document.getElementById('post-count').textContent = userPosts.length;
                
                if (userPosts.length > 0) {
                    // 隐藏无帖子提示
                    noPostsMessage.classList.add('hidden');
                    
                    // 清空现有内容
                    postsContainer.innerHTML = '';
                    
                    // 添加帖子
                    userPosts.forEach(post => {
                        const postElement = document.createElement('div');
                        postElement.className = 'border-b border-gray-700 pb-4 last:border-b-0 last:pb-0';
                        postElement.innerHTML = `
                            <div class="flex justify-between items-start">
                                <div>
                                    <div class="flex items-center space-x-2 mb-2">
                                        <span class="text-xs px-2 py-1 bg-royal-gold/20 text-royal-gold rounded">${post.category}</span>
                                        <span class="text-xs text-gray-400">${new Date(post.time).toLocaleString()}</span>
                                    </div>
                                    <h4 class="text-lg font-bold text-white mb-2">${post.title}</h4>
                                    <p class="text-gray-400 text-sm line-clamp-2 mb-3">${post.content}</p>
                                </div>
                                <div class="flex items-center space-x-4">
                                    <div class="text-center">
                                        <span class="block text-white font-bold">${post.likes || 0}</span>
                                        <span class="text-xs text-gray-400">点赞</span>
                                    </div>
                                    <div class="text-center">
                                        <span class="block text-white font-bold">${post.replies || 0}</span>
                                        <span class="text-xs text-gray-400">回复</span>
                                    </div>
                                </div>
                            </div>
                            <div class="flex space-x-3">
                                <button class="text-xs text-gray-400 hover:text-royal-gold" onclick="deletePost('${post.id}')">
                                    <i class="fas fa-trash-alt mr-1"></i>删除
                                </button>
                            </div>
                        `;
                        postsContainer.appendChild(postElement);
                    });
                } else {
                    // 显示无帖子提示
                    noPostsMessage.classList.remove('hidden');
                }
            }
            
            // 显示提示信息
            function showToast(message) {
                // 检查是否已存在toast元素，如果有则移除
                const existingToast = document.querySelector('.toast-notification');
                if (existingToast) {
                    existingToast.remove();
                }
                
                // 创建toast元素
                const toast = document.createElement('div');
                toast.className = 'toast-notification fixed top-4 right-4 bg-royal-gold text-dark px-6 py-3 rounded-lg shadow-xl transform translate-x-full opacity-0 transition-all duration-300 z-50 font-bold';
                toast.textContent = message;
                document.body.appendChild(toast);
                
                // 显示toast
                setTimeout(() => {
                    toast.classList.remove('translate-x-full', 'opacity-0');
                    toast.classList.add('translate-x-0', 'opacity-100');
                }, 10);
                
                // 3秒后隐藏toast
                setTimeout(() => {
                    toast.classList.remove('translate-x-0', 'opacity-100');
                    toast.classList.add('translate-x-full', 'opacity-0');
                    
                    // 动画结束后移除元素
                    setTimeout(() => {
                        if (document.body.contains(toast)) {
                            document.body.removeChild(toast);
                        }
                    }, 300);
                }, 3000);
            }
            
            // 删除帖子功能
            window.deletePost = function(postId) {
                if (confirm('确定要删除这个主题吗？')) {
                    const username = localStorage.getItem('username');
                    const userPosts = JSON.parse(localStorage.getItem('userPosts_' + username) || '[]');
                    const updatedPosts = userPosts.filter(post => post.id !== postId);
                    localStorage.setItem('userPosts_' + username, JSON.stringify(updatedPosts));
                    loadUserPosts();
                    showToast('主题已删除');
                }
            }
        });
