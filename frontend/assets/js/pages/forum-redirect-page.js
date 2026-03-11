/* Migrated from inline scripts in frontend/pages/forum_redirect.html */

// 简单的星空背景效果
        const stars = document.getElementById('starfield');
        
        // 创建星星
        for (let i = 0; i < 100; i++) {
            const star = document.createElement('div');
            star.style.position = 'absolute';
            star.style.width = Math.random() * 3 + 1 + 'px';
            star.style.height = star.style.width;
            star.style.backgroundColor = Math.random() < 0.3 ? '#ffd700' : '#ffffff';
            star.style.borderRadius = '50%';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.opacity = Math.random() * 0.8 + 0.2;
            star.style.animation = `twinkle ${Math.random() * 3 + 2}s infinite ease-in-out`;
            star.style.animationDelay = Math.random() * 5 + 's';
            
            stars.appendChild(star);
        }
        
        // 添加星星闪烁动画
        const style = document.createElement('style');
        style.textContent = `
            @keyframes twinkle {
                0%, 100% { opacity: 0.2; }
                50% { opacity: 0.8; }
            }
        `;
        document.head.appendChild(style);
        
        // 倒计时和跳转逻辑
        let seconds = 5;
        const secondsElement = document.getElementById('seconds');
        const countdownInterval = setInterval(() => {
            seconds--;
            secondsElement.textContent = seconds;
            
            if (seconds <= 0) {
                clearInterval(countdownInterval);
                redirectToForum();
            }
        }, 1000);
        
        // 手动跳转按钮
        document.getElementById('redirectButton').addEventListener('click', redirectToForum);
        
        // 跳转到论坛函数
        function redirectToForum() {
            // 直接跳转到论坛页面
            window.location.href = 'forum.html'; // 跳转到独立的论坛页面
        }
