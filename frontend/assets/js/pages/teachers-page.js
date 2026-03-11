/* Migrated from inline scripts in frontend/pages/teachers.html */

// 教师数据 - 占位文案
            const teacherData = {
                teacher1: {
                    name: "教师名称1",
                    title: "学院专业课程讲师",
                    category: "专业教学",
                    bio: "本教师拥有多年教学经验，专注于专业知识的传授和学生能力的培养。教学风格严谨而不失活力，注重理论与实践相结合，致力于为学生提供高质量的教育体验。",
                    achievements: [
                        "在专业领域发表多篇研究论文",
                        "获得学院优秀教师称号",
                        "指导学生在专业竞赛中取得优异成绩",
                        "参与编写多本专业教材",
                    ],
                    avatar: "/assets/images/npc_card.jpg",
                },
                teacher2: {
                    name: "教师名称2",
                    title: "学院专业课程讲师",
                    category: "专业教学",
                    bio: "本教师专注于专业技能的培养，拥有丰富的实践经验。教学风格注重互动，善于激发学生的学习兴趣和创新思维，帮助学生在专业领域建立坚实的基础。",
                    achievements: [
                        "主持多项专业研究项目",
                        "开发创新教学方法获得认可",
                        "建立专业实践教学体系",
                        "培养了众多优秀毕业生",
                    ],
                    avatar: "/assets/images/npc_card.jpg",
                },
                teacher3: {
                    name: "教师名称3",
                    title: "学院专业课程讲师",
                    category: "专业教学",
                    bio: "本教师致力于专业理论研究与教学改革，教学内容深入浅出，注重培养学生的批判性思维和解决问题的能力。在教学过程中注重个性化指导，帮助每位学生发挥最大潜能。",
                    achievements: [
                        "获得教学成果奖多项",
                        "开发专业在线学习资源",
                        "建立校企合作实践基地",
                        "担任专业评审委员会成员",
                    ],
                    avatar: "/assets/images/npc_card.jpg",
                },
                teacher4: {
                    name: "教师名称4",
                    title: "学院专业课程讲师",
                    category: "专业教学",
                    bio: "本教师拥有深厚的专业背景和丰富的行业经验，将实际应用与理论教学紧密结合。教学风格务实有效，注重培养学生的实践能力和职业素养，为学生的未来发展奠定坚实基础。",
                    achievements: [
                        "在行业内拥有广泛影响力",
                        "指导学生创新创业项目",
                        "参与制定专业人才培养方案",
                        "推动专业国际化合作",
                    ],
                    avatar: "/assets/images/npc_card.jpg",
                },
                teacher5: {
                    name: "教师名称5",
                    title: "学院专业课程讲师",
                    category: "专业教学",
                    bio: "本教师专注于专业前沿知识的传授，教学内容与时俱进。善于运用现代化教学手段，营造生动活泼的课堂氛围，激发学生的学习热情和探索精神。",
                    achievements: [
                        "参与专业领域重要科研项目",
                        "开发创新实验教学体系",
                        "获得校级教学技能大赛奖项",
                        "建立专业学习社区",
                    ],
                    avatar: "/assets/images/npc_card.jpg",
                },
                teacher6: {
                    name: "教师名称6",
                    title: "学院专业课程讲师",
                    category: "专业教学",
                    bio: "本教师致力于学生综合素质的培养，在专业教学的同时注重人文关怀和心理健康引导。教学风格温和亲切，善于与学生建立良好的沟通关系，帮助学生全面发展。",
                    achievements: [
                        "获得优秀教育工作者称号",
                        "开展学生成长指导工作",
                        "推动课程思政建设",
                        "建立学生支持服务体系",
                    ],
                    avatar: "/assets/images/npc_card.jpg",
                },
            };

            // 主题切换功能
            function setupThemeToggle() {
                const themeToggle = document.getElementById("theme-toggle");
                const mobileThemeToggle = document.getElementById(
                    "mobile-theme-toggle",
                );
                const body = document.body;
                const logoImage = document.getElementById("logo-image");
                const academyDescriptionContainer = document.getElementById(
                    "academy-description",
                );
                const academyImage = document.getElementById("academy-image");
                const academyTitle = document.getElementById("academy-title");
                const pageTitle = document.title;

                // 学院描述文本
                const academyDescriptions = {
                    royal: `无论从环境，设施还是教学质量都首屈一指的以召唤学/魔咒学/语言学为名誉科目的顶尖学院。为了给学生提供优秀的学习环境，主校区坐落于（岛屿名称），依靠数量庞大的传送阵沟通各方，在理论课程之余也会定期为学生提供模拟环境/地下迷宫/保密遗迹等丰富的实践课程。
 对于学生质量的要求极高，在家境/天赋/品行上都有严格的审核制度，整体氛围可以称得上微缩的贵族社会，在这里的一举一动甚至可以牵动国家政坛。
 如若前来，请您再度审视自己以保证自己是否达到招生标准。
 当然，如果您确实足够优秀，格洛里安也并非没有特殊渠道的先例，详情请使用水晶联系招生办，定好时间再面议。`,
                    magic: `学习是魔塔的根基，却也是这里众多优点中最渺小的一点，不至于学习，魔塔坐落于边境四处，其中的高级魔法师承包委托，销售魔药产品，并且为所有想要求学的人提供学习环境等事务，是为国家资金流动和长久治安提供保障的多元一体的地方。
 教师的多样化特色化以及平价化是这里区别于其他学院最显著的地方。学费只是象征性的意义，魔塔的收入来源另有他处。
 只要有天赋，你不是学不会，只是这个教学方式不对而已。魔塔的教师这样信赖并践行着因材施教的方针。
 如果您是因为落榜格洛里安才不得不来这里的，我们的考核并不比那里轻松，如果您是真心来求学的，我们的考核并不比生活艰难。`,
                };

                // 检查localStorage中的主题设置
                const savedTheme = localStorage.getItem("theme");
                if (savedTheme === "magic") {
                    body.classList.remove("theme-royal");
                    body.classList.add("theme-magic");
                    themeToggle.textContent = "切换至皇族主题";
                    mobileThemeToggle.textContent = "切换至皇族主题";
                    if (logoImage) {
                        logoImage.src = "../assets/icons/badge.png";
                        logoImage.alt = "魔塔徽章";
                    }
                    if (academyImage) {
                        academyImage.src = "../assets/icons/badge.png";
                        academyImage.alt = "魔塔";
                    }
                    if (academyDescriptionContainer) {
                        academyDescriptionContainer.innerHTML =
                            academyDescriptions.magic
                                .split("\n")
                                .map(
                                    (p) =>
                                        `<p class="text-main mb-4">${p.trim()}</p>`,
                                )
                                .join("");
                    }
                    if (academyTitle) {
                        academyTitle.textContent = "魔塔的起源";
                    }
                    if (pageTitle) {
                        document.title = "师资力量 - 魔塔";
                    }
                } else {
                    body.classList.remove("theme-magic");
                    body.classList.add("theme-royal");
                    themeToggle.textContent = "切换至魔塔主题";
                    mobileThemeToggle.textContent = "切换至魔塔主题";
                    if (logoImage) {
                        logoImage.src = "../assets/icons/badge.png";
                        logoImage.alt = "皇家学院徽章";
                    }
                    if (academyImage) {
                        academyImage.src = "../assets/icons/badge.png";
                        academyImage.alt = "格洛里安学院";
                    }
                    if (academyDescriptionContainer) {
                        academyDescriptionContainer.innerHTML =
                            academyDescriptions.royal
                                .split("\n")
                                .map(
                                    (p) =>
                                        `<p class="text-main mb-4">${p.trim()}</p>`,
                                )
                                .join("");
                    }
                    if (academyTitle) {
                        academyTitle.textContent = "格洛里安学院的起源";
                    }
                    if (pageTitle) {
                        document.title = "师资力量 - 格洛里安学院";
                    }
                }

                // 添加主题切换事件监听器
                function toggleTheme() {
                    if (body.classList.contains("theme-royal")) {
                        body.classList.remove("theme-royal");
                        body.classList.add("theme-magic");
                        themeToggle.textContent = "切换至皇族主题";
                        mobileThemeToggle.textContent = "切换至皇族主题";
                        localStorage.setItem("theme", "magic");
                        if (logoImage) {
                            logoImage.src = "../assets/icons/badge.png";
                            logoImage.alt = "魔塔徽章";
                        }
                        if (academyImage) {
                            academyImage.src = "../assets/icons/badge.png";
                            academyImage.alt = "魔塔";
                        }
                        if (academyDescriptionContainer) {
                            academyDescriptionContainer.innerHTML =
                                academyDescriptions.magic
                                    .split("\n")
                                    .map(
                                        (p) =>
                                            `<p class="text-main mb-4">${p.trim()}</p>`,
                                    )
                                    .join("");
                        }
                        if (academyTitle) {
                            academyTitle.textContent = "魔塔的起源";
                        }
                        if (pageTitle) {
                            document.title = "师资力量 - 魔塔";
                        }
                    } else {
                        body.classList.remove("theme-magic");
                        body.classList.add("theme-royal");
                        themeToggle.textContent = "切换至魔塔主题";
                        mobileThemeToggle.textContent = "切换至魔塔主题";
                        localStorage.setItem("theme", "royal");
                        if (logoImage) {
                            logoImage.src = "../assets/icons/badge.png";
                            logoImage.alt = "皇家学院徽章";
                        }
                        if (academyImage) {
                            academyImage.src = "../assets/icons/badge.png";
                            academyImage.alt = "格洛里安学院";
                        }
                        if (academyDescriptionContainer) {
                            academyDescriptionContainer.innerHTML =
                                academyDescriptions.royal
                                    .split("\n")
                                    .map(
                                        (p) =>
                                            `<p class="text-main mb-4">${p.trim()}</p>`,
                                    )
                                    .join("");
                        }
                        if (academyTitle) {
                            academyTitle.textContent = "格洛里安学院的起源";
                        }
                        if (pageTitle) {
                            document.title = "师资力量 - 格洛里安学院";
                        }
                    }
                }

                themeToggle.addEventListener("click", toggleTheme);
                mobileThemeToggle.addEventListener("click", toggleTheme);
            }

            // 移动端菜单功能
            function setupMobileMenu() {
                const mobileMenuBtn =
                    document.getElementById("mobile-menu-btn");
                const mobileMenu = document.getElementById("mobile-menu");

                mobileMenuBtn.addEventListener("click", () => {
                    mobileMenu.classList.toggle("hidden");
                });
            }

            // 选项卡切换功能
            function setupTabs() {
                const tabBtns = document.querySelectorAll(".tab-btn");
                const tabContents = document.querySelectorAll(".tab-content");

                tabBtns.forEach((btn) => {
                    btn.addEventListener("click", () => {
                        // 移除所有按钮的active状态
                        tabBtns.forEach((b) => {
                            b.classList.remove(
                                "active",
                                "bg-accent",
                                "text-main",
                            );
                            b.classList.add(
                                "text-accent",
                                "hover:bg-accent/10",
                            );
                        });

                        // 为当前按钮添加active状态
                        btn.classList.add("active", "bg-accent", "text-main");
                        btn.classList.remove(
                            "text-accent",
                            "hover:bg-accent/10",
                        );

                        // 隐藏所有内容
                        tabContents.forEach((content) => {
                            content.classList.add("hidden");
                        });

                        // 显示对应内容
                        const tabId = btn.getAttribute("data-tab") + "-content";
                        document
                            .getElementById(tabId)
                            .classList.remove("hidden");
                    });
                });
            }

            // 教师筛选功能
            function setupTeacherFilter() {
                const filterBtns = document.querySelectorAll(
                    ".teacher-filter-btn",
                );
                const teacherCards = document.querySelectorAll(".teacher-card");

                filterBtns.forEach((btn) => {
                    btn.addEventListener("click", () => {
                        // 移除所有按钮的active状态
                        filterBtns.forEach((b) => {
                            b.classList.remove("active", "bg-accent/20");
                        });

                        // 为当前按钮添加active状态
                        btn.classList.add("active", "bg-accent/20");

                        const filter = btn.getAttribute("data-filter");

                        // 筛选教师卡片
                        teacherCards.forEach((card) => {
                            if (
                                filter === "all" ||
                                card.getAttribute("data-category") === filter
                            ) {
                                card.classList.remove("hidden");
                            } else {
                                card.classList.add("hidden");
                            }
                        });
                    });
                });
            }

            // 显示教师详情
            function showTeacherProfile(teacherId) {
                const modal = document.getElementById("teacher-profile-modal");
                const content = document.getElementById(
                    "teacher-profile-content",
                );
                const teacher = teacherData[teacherId];

                if (teacher) {
                    let achievementsHtml = "";
                    teacher.achievements.forEach((achievement) => {
                        achievementsHtml += `
                        <li class="flex items-start mb-2">
                            <span class="text-accent mr-2"><i class="fas fa-star"></i></span>
                            <span>${achievement}</span>
                        </li>
                    `;
                    });

                    content.innerHTML = `
                    <div class="grid md:grid-cols-2 gap-8">
                        <div>
                            <div class="relative">
                                <img src="${teacher.avatar}" alt="${teacher.name}" class="w-full h-[420px] object-cover rounded-xl border-2 border-accent shadow-accent" onerror="this.src='/assets/images/npc_card.jpg'">
                                <div class="absolute top-4 left-4 bg-accent text-main px-3 py-1 rounded-full text-sm font-bold">
                                    ${teacher.category}
                                </div>
                            </div>
                        </div>
                        <div>
                            <h3 class="text-3xl font-bold text-accent mb-2">${teacher.name}</h3>
                            <p class="text-xl text-main mb-6">${teacher.title}</p>
                            <div class="mb-6">
                                <h4 class="text-xl font-bold text-accent mb-3">个人简介</h4>
                                <p class="text-main leading-relaxed">${teacher.bio}</p>
                            </div>
                            <div>
                                <h4 class="text-xl font-bold text-accent mb-3">主要成就</h4>
                                <ul class="text-main">
                                    ${achievementsHtml}
                                </ul>
                            </div>
                        </div>
                    </div>
                `;

                    modal.classList.remove("hidden");
                    document.body.style.overflow = "hidden";
                }
            }

            // 关闭教师详情
            function closeTeacherProfile() {
                const modal = document.getElementById("teacher-profile-modal");
                modal.classList.add("hidden");
                document.body.style.overflow = "";
            }

            // 页面加载完成后初始化
            document.addEventListener("DOMContentLoaded", () => {
                setupThemeToggle();
                setupMobileMenu();
                setupTabs();
                setupTeacherFilter();
            });


