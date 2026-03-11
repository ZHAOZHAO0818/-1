/* Migrated from inline scripts in frontend/pages/index.html */

// 为课程筛选按钮添加点击交互效果
                    document.addEventListener("DOMContentLoaded", function () {
                        const filterButtons = document.querySelectorAll(
                            "#courses .filter-btn",
                        );
                        const courseCards = document.querySelectorAll(
                            "#courses .magic-card",
                        );

                        filterButtons.forEach((button) => {
                            button.addEventListener("click", function () {
                                // 移除所有按钮的活跃状态
                                filterButtons.forEach((btn) => {
                                    btn.classList.remove(
                                        "active",
                                        "gold-border",
                                    );
                                });
                                // 为当前点击的按钮添加活跃状态
                                this.classList.add("active", "gold-border");

                                // 获取筛选条件
                                const filter = this.getAttribute("data-filter");

                                // 筛选课程卡片
                                courseCards.forEach((card) => {
                                    const tags =
                                        card.querySelectorAll(".course-tag");
                                    let shouldShow = false;

                                    if (filter === "all") {
                                        shouldShow = true;
                                    } else {
                                        tags.forEach((tag) => {
                                            if (tag.textContent === filter) {
                                                shouldShow = true;
                                            }
                                        });
                                    }

                                    // 显示或隐藏卡片
                                    card.style.display = shouldShow
                                        ? ""
                                        : "none";
                                });
                            });
                        });
                    });

// 为筛选按钮添加点击事件
                    document
                        .querySelectorAll(".filter-btn")
                        .forEach((button) => {
                            button.addEventListener("click", () => {
                                // 移除所有按钮的活跃状态
                                document
                                    .querySelectorAll(".filter-btn")
                                    .forEach((btn) => {
                                        btn.classList.remove("active");
                                    });
                                // 为当前点击的按钮添加活跃状态
                                button.classList.add("active");

                                // 获取筛选条件
                                const filter =
                                    button.getAttribute("data-filter");

                                // 获取所有排名行
                                const rows =
                                    document.querySelectorAll(
                                        "#ranking tbody tr",
                                    );

                                // 筛选逻辑
                                rows.forEach((row) => {
                                    if (filter === "all") {
                                        // 显示全部
                                        row.style.display = "";
                                    } else {
                                        // 根据学院筛选
                                        const college =
                                            row.getAttribute("data-college");
                                        if (college === filter) {
                                            row.style.display = "";
                                        } else {
                                            row.style.display = "none";
                                        }
                                    }
                                });
                            });
                        });

// 主题切换功能
            const themeToggle = document.getElementById("theme-toggle");
            const mobileThemeToggle = document.getElementById(
                "mobile-theme-toggle",
            );
            const body = document.body;
            const magicRunes = document.querySelectorAll(".magic-rune");
            const magicCircles = document.querySelectorAll(".magic-circle");
            let isMagicTheme = false;

            function toggleTheme() {
                isMagicTheme = !isMagicTheme;

                if (isMagicTheme) {
                    body.classList.remove("theme-royal");
                    body.classList.add("theme-magic");
                    themeToggle.textContent = "切换至格洛里安主题";
                    mobileThemeToggle.textContent = "切换至格洛里安主题";

                    // 更新魔法装饰颜色
                    magicRunes.forEach((rune) => {
                        rune.style.color = "#9D4EDD";
                    });
                    magicCircles.forEach((circle) => {
                        circle.style.color = "#9D4EDD";
                    });
                } else {
                    body.classList.remove("theme-magic");
                    body.classList.add("theme-royal");
                    themeToggle.textContent = "切换至魔塔主题";
                    mobileThemeToggle.textContent = "切换至魔塔主题";

                    // 更新魔法装饰颜色
                    magicRunes.forEach((rune) => {
                        rune.style.color = "#D4AF37";
                    });
                    magicCircles.forEach((circle) => {
                        circle.style.color = "#D4AF37";
                    });
                }

                // 更新图表颜色
                updateCharts();
            }

            themeToggle.addEventListener("click", toggleTheme);
            mobileThemeToggle.addEventListener("click", toggleTheme);

            // 移动端菜单切换
            const mobileMenuToggle =
                document.getElementById("mobile-menu-toggle");
            const mobileMenu = document.getElementById("mobile-menu");

            mobileMenuToggle.addEventListener("click", () => {
                mobileMenu.classList.toggle("active");
            });

            // 筛选按钮功能
            const filterButtons = document.querySelectorAll(".filter-btn");

            filterButtons.forEach((button) => {
                button.addEventListener("click", () => {
                    filterButtons.forEach((btn) =>
                        btn.classList.remove("active"),
                    );
                    button.classList.add("active");
                });
            });

            // 滚动显示动画
            function handleScrollReveal() {
                const elements = document.querySelectorAll(".scroll-reveal");

                elements.forEach((element) => {
                    const elementTop = element.getBoundingClientRect().top;
                    const windowHeight = window.innerHeight;

                    if (elementTop < windowHeight * 0.85) {
                        element.classList.add("active");
                    }
                });
            }

            window.addEventListener("scroll", handleScrollReveal);
            window.addEventListener("load", handleScrollReveal);

            // 图表初始化
            let houseChart, subjectsChart;

            function initCharts() {
                // 学院总分排名图表
                const houseCtx = document
                    .getElementById("houseChart")
                    .getContext("2d");
                houseChart = new Chart(houseCtx, {
                    type: "bar",
                    data: {
                        labels: ["格洛里安学院", "魔塔"],
                        datasets: [
                            {
                                label: "学院总分",
                                data: [9200, 9050],
                                backgroundColor: getChartColors(),
                                borderWidth: 1,
                            },
                        ],
                    },
                    options: getChartOptions(),
                });

                // 各科目平均分图表
                const subjectsCtx = document
                    .getElementById("subjectsChart")
                    .getContext("2d");
                subjectsChart = new Chart(subjectsCtx, {
                    type: "radar",
                    data: {
                        labels: [
                            "基础魔法",
                            "元素魔法",
                            "防御魔法",
                            "变形术",
                            "魔药学",
                        ],
                        datasets: [
                            {
                                label: "格洛里安学院",
                                data: [92, 85, 95, 90, 88],
                                backgroundColor: "rgba(212, 175, 55, 0.2)",
                                borderColor: "rgba(212, 175, 55, 1)",
                                pointBackgroundColor: "rgba(212, 175, 55, 1)",
                            },
                            {
                                label: "魔塔",
                                data: [90, 94, 88, 92, 95],
                                backgroundColor: "rgba(157, 78, 221, 0.2)",
                                borderColor: "rgba(157, 78, 221, 1)",
                                pointBackgroundColor: "rgba(157, 78, 221, 1)",
                            },
                        ],
                    },
                    options: getChartOptions(),
                });
            }

            function getChartColors() {
                return isMagicTheme
                    ? ["rgba(157, 78, 221, 0.7)", "rgba(58, 12, 163, 0.7)"]
                    : ["rgba(212, 175, 55, 0.7)", "rgba(205, 127, 50, 0.7)"];
            }

            function getChartOptions() {
                const textColor = isMagicTheme
                    ? "rgba(224, 195, 252, 0.7)"
                    : "rgba(93, 64, 55, 0.7)";
                const gridColor = isMagicTheme
                    ? "rgba(255, 255, 255, 0.1)"
                    : "rgba(0, 0, 0, 0.1)";

                return {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            grid: { color: gridColor },
                            ticks: { color: textColor },
                        },
                        x: {
                            grid: { color: gridColor },
                            ticks: { color: textColor },
                        },
                        r: {
                            angleLines: { color: gridColor },
                            grid: { color: gridColor },
                            pointLabels: { color: textColor },
                            ticks: {
                                color: textColor,
                                backdropColor: "transparent",
                            },
                        },
                    },
                    plugins: {
                        legend: {
                            labels: { color: textColor },
                        },
                    },
                };
            }

            function updateCharts() {
                if (houseChart && subjectsChart) {
                    houseChart.data.datasets[0].backgroundColor =
                        getChartColors();
                    houseChart.options = getChartOptions();
                    houseChart.update();

                    // 更新雷达图颜色
                    subjectsChart.data.datasets[0].backgroundColor =
                        isMagicTheme
                            ? "rgba(157, 78, 221, 0.2)"
                            : "rgba(212, 175, 55, 0.2)";

                    subjectsChart.data.datasets[0].borderColor = isMagicTheme
                        ? "rgba(157, 78, 221, 1)"
                        : "rgba(212, 175, 55, 1)";

                    subjectsChart.data.datasets[0].pointBackgroundColor =
                        isMagicTheme
                            ? "rgba(157, 78, 221, 1)"
                            : "rgba(212, 175, 55, 1)";

                    subjectsChart.options = getChartOptions();
                    subjectsChart.update();
                }
            }

            // 创建魔法粒子背景
            function initMagicParticles() {
                const particlesContainer =
                    document.getElementById("particles-bg");

                // 创建更多魔法粒子
                for (let i = 0; i < 80; i++) {
                    const particle = document.createElement("div");
                    particle.classList.add("magic-spark");
                    particle.style.width = Math.random() * 3 + 1 + "px";
                    particle.style.height = particle.style.width;
                    particle.style.top = Math.random() * 100 + "%";
                    particle.style.left = Math.random() * 100 + "%";
                    particle.style.opacity = Math.random() * 0.5 + 0.2;
                    particle.style.animationDuration =
                        Math.random() * 10 + 5 + "s";
                    particle.style.animationDelay = Math.random() * 5 + "s";

                    // 根据当前主题设置颜色
                    particle.style.color = isMagicTheme ? "#9D4EDD" : "#D4AF37";

                    particlesContainer.appendChild(particle);
                }
            }

            // 初始化
            window.addEventListener("load", () => {
                initCharts();
                initMagicParticles();
                handleScrollReveal();

                // 随机位置创建额外的魔法符文
                const runes = ["✧", "✦", "✩", "✪", "✫", "✬", "✭", "✮", "✯"];
                const body = document.body;

                for (let i = 0; i < 5; i++) {
                    const rune = document.createElement("div");
                    rune.classList.add("magic-rune");
                    rune.textContent =
                        runes[Math.floor(Math.random() * runes.length)];
                    rune.style.top = Math.random() * 100 + "%";
                    rune.style.left = Math.random() * 100 + "%";
                    rune.style.fontSize = Math.random() * 3 + 2 + "rem";
                    rune.style.animationDuration =
                        Math.random() * 15 + 10 + "s";
                    rune.style.animationDelay = Math.random() * 5 + "s";
                    rune.style.color = isMagicTheme ? "#9D4EDD" : "#D4AF37";

                    body.appendChild(rune);
                    magicRunes.push(rune);
                }
            });

            // 最简单、最可靠的星空背景实现 - 立即执行
            (function starfieldInit() {
                console.log("[星空背景] 脚本开始执行");

                // 全局错误捕获
                window.addEventListener("error", function (e) {
                    console.error("[星空背景] 页面错误:", e.message);
                });

                // 立即创建canvas元素并添加到body
                const canvas = document.createElement("canvas");
                canvas.id = "starfield";
                canvas.style.position = "fixed";
                canvas.style.top = "0";
                canvas.style.left = "0";
                canvas.style.width = "100%";
                canvas.style.height = "100%";
                canvas.style.zIndex = "0";
                canvas.style.pointerEvents = "none";

                // 添加到body的最前面
                document.body.insertBefore(canvas, document.body.firstChild);
                console.log("[星空背景] Canvas元素已创建并添加到页面");

                // 获取上下文
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    console.error("[星空背景] 无法获取Canvas上下文！");
                    return;
                }

                // 简单的尺寸设置
                function setCanvasSize() {
                    canvas.width = window.innerWidth;
                    canvas.height = window.innerHeight;
                    console.log(
                        `[星空背景] Canvas尺寸设置为: ${canvas.width}x${canvas.height}`,
                    );
                }

                // 初始设置尺寸
                setCanvasSize();

                // 窗口大小改变时重新设置
                window.addEventListener("resize", setCanvasSize);

                // 简单的星星数组
                let stars = [];
                const starCount = 200; // 减少到200个星星，确保性能

                // 创建星星
                function initStars() {
                    stars = [];
                    for (let i = 0; i < starCount; i++) {
                        stars.push({
                            x: Math.random() * canvas.width,
                            y: Math.random() * canvas.height,
                            size: Math.random() * 2 + 0.5,
                            speed: Math.random() * 0.2 + 0.05,
                            // 固定亮度，避免闪烁计算导致性能问题
                            brightness: Math.random() * 0.5 + 0.5,
                        });
                    }
                    console.log(`[星空背景] 已创建 ${starCount} 个星星`);
                }

                // 立即初始化星星
                initStars();

                // 主绘制函数 - 最简单的实现
                function render() {
                    // 快速清除画布
                    ctx.clearRect(0, 0, canvas.width, canvas.height);

                    // 绘制所有星星
                    for (let i = 0; i < stars.length; i++) {
                        const star = stars[i];

                        // 更新位置
                        star.y += star.speed;

                        // 简单的水平移动
                        star.x += Math.sin(star.y * 0.01) * 0.05;

                        // 重置位置
                        if (star.y > canvas.height) {
                            star.y = 0;
                            star.x = Math.random() * canvas.width;
                        }

                        // 直接绘制简单的圆形星星
                        ctx.beginPath();
                        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                        // 使用金色系颜色
                        ctx.fillStyle = `rgba(218, 165, 32, ${star.brightness})`;
                        ctx.fill();

                        // 添加一个更小的亮点增加效果
                        if (star.brightness > 0.7) {
                            ctx.beginPath();
                            ctx.arc(
                                star.x,
                                star.y,
                                star.size * 0.5,
                                0,
                                Math.PI * 2,
                            );
                            ctx.fillStyle = "rgba(255, 215, 0, 0.8)";
                            ctx.fill();
                        }
                    }

                    // 继续动画
                    requestAnimationFrame(render);
                }

                // 立即开始渲染，不延迟
                render();
                console.log("[星空背景] 星空动画已启动！");

                // 添加简单的调试按钮
                setTimeout(function () {
                    const btn = document.createElement("button");
                    btn.textContent = "⭐ 测试星空";
                    btn.style.cssText =
                        "position:fixed;bottom:20px;right:20px;z-index:9999;padding:10px 20px;background:#FFD700;color:#000;border:none;border-radius:5px;cursor:pointer;font-weight:bold;";
                    btn.onclick = function () {
                        initStars();
                        alert("星空已重置！");
                    };
                    document.body.appendChild(btn);
                    console.log("[星空背景] 调试按钮已添加");
                }, 1000);
            })();

            // 处理URL参数
            document.addEventListener("DOMContentLoaded", function () {
                // 获取URL参数
                const urlParams = new URLSearchParams(window.location.search);
                const page = urlParams.get("page");

                // 如果参数是forum，滚动到论坛部分
                if (page === "forum") {
                    // 查找论坛部分
                    const forumSection = document.querySelector(
                        "#forum, .forum-section",
                    );
                    if (forumSection) {
                        // 滚动到论坛部分
                        setTimeout(() => {
                            forumSection.scrollIntoView({ behavior: "smooth" });
                        }, 500);
                    }
                }
            });

document.addEventListener("DOMContentLoaded", function () {
                // 为筛选按钮添加点击事件
                document.querySelectorAll(".filter-btn").forEach((button) => {
                    button.addEventListener("click", function () {
                        // 移除所有按钮的活跃状态
                        document
                            .querySelectorAll(".filter-btn")
                            .forEach((btn) => {
                                btn.classList.remove("active");
                            });
                        // 为当前点击的按钮添加活跃状态
                        this.classList.add("active");

                        // 获取筛选条件
                        const filter = this.getAttribute("data-filter");

                        // 获取所有排名行
                        const rows =
                            document.querySelectorAll("#ranking tbody tr");

                        // 筛选逻辑
                        rows.forEach((row) => {
                            if (filter === "all") {
                                // 显示全部
                                row.style.display = "";
                            } else {
                                // 根据学院筛选
                                const college =
                                    row.getAttribute("data-college");
                                if (college === filter) {
                                    row.style.display = "";
                                } else {
                                    row.style.display = "none";
                                }
                            }
                        });
                    });
                });
            });
