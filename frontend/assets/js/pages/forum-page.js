/* Migrated from inline scripts in frontend/pages/forum.html */

document.addEventListener(
                                "DOMContentLoaded",
                                function () {
                                    const categoryItems =
                                        document.querySelectorAll(
                                            ".category-item",
                                        );
                                    const forumPosts =
                                        document.querySelectorAll(
                                            ".forum-post",
                                        );

                                    // 涓哄笘瀛愭坊鍔犳爣绛炬暟鎹睘鎬?                                    forumPosts.forEach((post, index) => {
                                        // 鏍规嵁绱㈠紩鍒嗛厤涓嶅悓鏍囩
                                        const tags = [
                                            "鍚愭Ы鍖哄煙",
                                            "瀛︾敓浜掑姩",
                                            "涓昏鐮旂┒",
                                            "鏀嚎鐮旂┒",
                                        ];
                                        const randomTag =
                                            tags[index % tags.length];
                                        post.setAttribute(
                                            "data-tag",
                                            randomTag,
                                        );
                                    });

                                    categoryItems.forEach((item) => {
                                        item.addEventListener(
                                            "click",
                                            function (e) {
                                                e.preventDefault();
                                                const selectedTag =
                                                    this.getAttribute(
                                                        "data-tag",
                                                    );

                                                // 鏍规嵁閫変腑鐨勬爣绛剧瓫閫夊笘瀛?                                                forumPosts.forEach((post) => {
                                                    const postTag =
                                                        post.getAttribute(
                                                            "data-tag",
                                                        );
                                                    if (
                                                        postTag === selectedTag
                                                    ) {
                                                        post.style.display =
                                                            "block";
                                                    } else {
                                                        post.style.display =
                                                            "none";
                                                    }
                                                });

                                                // 楂樹寒褰撳墠閫変腑鐨勫垎绫婚」
                                                categoryItems.forEach((cat) =>
                                                    cat.classList.remove(
                                                        "bg-royal-gold/10",
                                                    ),
                                                );
                                                this.classList.add(
                                                    "bg-royal-gold/10",
                                                );
                                            },
                                        );
                                    });
                                },
                            );

// 鑾峰彇Canvas鍏冪礌鍜屼笂涓嬫枃
            const canvas = document.getElementById("starfield");
            const ctx = canvas.getContext("2d");

            // 璁剧疆Canvas灏哄涓虹獥鍙ｅぇ灏?            function resizeCanvas() {
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;
            }

            // 鍒濆鍖栨椂璋冩暣Canvas灏哄
            resizeCanvas();

            // 绐楀彛澶у皬鏀瑰彉鏃堕噸鏂拌皟鏁碈anvas灏哄
            window.addEventListener("resize", resizeCanvas);

            // 鏄熸槦绫?            class Star {
                constructor() {
                    this.reset();
                }

                // 閲嶇疆鏄熸槦浣嶇疆鍜屽睘鎬?                reset() {
                    // 3D绌洪棿涓殑浣嶇疆 (x, y, z)
                    this.x = Math.random() * 800 - 400; // -400 鍒?400
                    this.y = Math.random() * 800 - 400; // -400 鍒?400
                    this.z = Math.random() * 400 + 100; // 100 鍒?500

                    // 鍒濆棰滆壊鍜屼寒搴?                    this.brightness = Math.random() * 0.4 + 0.1; // 0.1 鍒?0.5

                    // 鏍规嵁z杞翠綅缃缃垵濮嬪ぇ灏?                    this.size = this.getSize();

                    // 淇濆瓨鍒濆浣嶇疆鐢ㄤ簬鎷栧熬鏁堟灉
                    this.previousPositions = [];
                    // 鏄熸槦绫诲瀷锛歵rue涓哄洓瑙掓槦锛宖alse涓哄渾褰㈡槦
                    this.isFourPointed = Math.random() < 0.3; // 30%姒傜巼涓哄洓瑙掓槦
                }

                // 鏍规嵁z杞翠綅缃绠楁槦鏄熷ぇ灏?                getSize() {
                    // 瓒婅繙鐨勬槦鏄熺湅璧锋潵瓒婂皬
                    // 澧炲ぇ鏄熸槦灏哄
                    return Math.max(0.2, 2.5 - this.z / 100);
                }

                // 鏇存柊鏄熸槦浣嶇疆
                update(speed, mouseX, mouseY, mouseControl) {
                    // 淇濆瓨褰撳墠浣嶇疆鐢ㄤ簬鎷栧熬鏁堟灉
                    this.previousPositions.push({
                        x: this.x,
                        y: this.y,
                        z: this.z,
                    });

                    // 闄愬埗鎷栧熬闀垮害
                    if (this.previousPositions.length > 5) {
                        this.previousPositions.shift();
                    }

                    // 鏍规嵁榧犳爣浣嶇疆璋冩暣鏄熸槦绉诲姩鏂瑰悜锛堣瑙掓帶鍒讹級
                    if (mouseControl) {
                        // 鍑忓皬榧犳爣褰卞搷锛屼娇鎺у埗鏇磋嚜鐒?                        const dx = mouseX * 0.0005;
                        const dy = mouseY * 0.0005;
                        this.x += dx * (speed * 2);
                        this.y += dy * (speed * 2);
                    }

                    // 鍚戣瀵熻€呯Щ鍔紙z杞村噺灏忥級
                    this.z -= speed;

                    // 褰撴槦鏄熻繃浜庢帴杩戣瀵熻€呮椂閲嶇疆浣嶇疆
                    if (this.z < 1) {
                        this.reset();
                    }

                    // 鏇存柊鏄熸槦澶у皬
                    this.size = this.getSize();

                    // 鏇存柊浜害锛堣秺杩戣秺浜級
                    this.brightness = Math.min(1, 0.2 + (1 - this.z / 500));
                }

                // 缁樺埗鍥涜鏄熸槦
                drawFourPointedStar(ctx, x, y, size, brightness) {
                    // 璁剧疆鍥哄畾鐨勬槦鏄熼鑹诧紙鐨囨棌閲戣壊涓婚锛?                    const color1 = "rgba(255, 215, 0, ";
                    const color2 = "rgba(218, 165, 32, ";

                    // 鍒涘缓娓愬彉
                    const gradient = ctx.createRadialGradient(
                        x,
                        y,
                        0,
                        x,
                        y,
                        size * 2,
                    );
                    gradient.addColorStop(0, color1 + brightness + ")");
                    gradient.addColorStop(1, color2 + brightness * 0.4 + ")");

                    ctx.fillStyle = gradient;
                    ctx.beginPath();

                    // 缁樺埗鍥涜鏄?                    const outerSize = size * 1.5;
                    const innerSize = size * 0.5;

                    // 缁樺埗鍏釜鐐癸紙鍥涗釜澶栬锛屽洓涓唴瑙掞級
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

                // 缁樺埗鏄熸槦
                draw(ctx, showTrails) {
                    // 閫忚鎶曞奖锛氬皢3D鍧愭爣杞崲涓?D灞忓箷鍧愭爣
                    const scale = 300 / this.z;
                    const x2d = this.x * scale + canvas.width / 2;
                    const y2d = this.y * scale + canvas.height / 2;

                    // 缁樺埗鎷栧熬鏁堟灉
                    if (showTrails && this.previousPositions.length > 1) {
                        ctx.beginPath();
                        ctx.moveTo(x2d, y2d);

                        // 缁樺埗鎷栧熬
                        for (
                            let i = 0;
                            i < this.previousPositions.length;
                            i++
                        ) {
                            const pos = this.previousPositions[i];
                            const trailScale = 300 / pos.z;
                            const trailX =
                                pos.x * trailScale + canvas.width / 2;
                            const trailY =
                                pos.y * trailScale + canvas.height / 2;

                            ctx.lineTo(trailX, trailY);
                        }

                        // 璁剧疆鎷栧熬鏍峰紡锛屼娇鐢ㄥ浐瀹氱殑閲戣壊涓婚棰滆壊
                        const trailColor = "rgba(218, 165, 32, ";
                        ctx.strokeStyle =
                            trailColor + this.brightness * 0.3 + ")";
                        ctx.lineWidth = this.size * 0.3;
                        ctx.stroke();
                    }

                    // 鏍规嵁鏄熸槦绫诲瀷缁樺埗涓嶅悓褰㈢姸
                    if (this.isFourPointed) {
                        // 缁樺埗鍥涜鏄?                        this.drawFourPointedStar(
                            ctx,
                            x2d,
                            y2d,
                            this.size,
                            this.brightness,
                        );
                    } else {
                        // 缁樺埗鍦嗗舰鏄熸槦
                        ctx.beginPath();
                        ctx.arc(x2d, y2d, this.size, 0, Math.PI * 2);

                        // 鍒涘缓娓愬彉鏁堟灉锛岃缃浐瀹氱殑鏄熸槦棰滆壊锛堢殗鏃忛噾鑹蹭富棰橈級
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
                        gradient.addColorStop(
                            0,
                            color1 + this.brightness + ")",
                        );
                        gradient.addColorStop(
                            1,
                            color2 + this.brightness * 0.4 + ")",
                        );

                        ctx.fillStyle = gradient;
                        ctx.fill();
                    }
                }
            }

            // 鏄熺┖鍦烘櫙绫?            class Starfield {
                constructor() {
                    this.stars = [];
                    this.speed = 0.2; // 杩涗竴姝ラ檷浣庨€熷害
                    this.density = 500; // 澶у箙鍑忓皯鏄熸槦鏁伴噺浠ユ彁楂樻€ц兘
                    this.showTrails = true;
                    this.mouseControl = true;
                    this.mouseX = 0;
                    this.mouseY = 0;
                    this.lastTime = 0;
                    this.animationId = null;

                    // 鍒濆鍖栨槦绌?                    this.init();

                    // 娣诲姞浜嬩欢鐩戝惉鍣?                    this.addEventListeners();
                }

                // 鍒濆鍖栨槦绌?                init() {
                    // 娓呯┖鐜版湁鏄熸槦
                    this.stars = [];

                    // 鍒涘缓鏂版槦鏄?                    for (let i = 0; i < this.density; i++) {
                        this.stars.push(new Star());
                    }
                }

                // 娣诲姞浜嬩欢鐩戝惉鍣?                addEventListeners() {
                    // 榧犳爣绉诲姩浜嬩欢
                    document.addEventListener("mousemove", (e) => {
                        // 灏嗛紶鏍囦綅缃浆鎹负鐩稿浜庣敾甯冧腑蹇冪殑鍧愭爣
                        this.mouseX = e.clientX - canvas.width / 2;
                        this.mouseY = e.clientY - canvas.height / 2;
                    });

                    // 鐐瑰嚮浜嬩欢閲嶇疆瑙嗗浘
                    document.addEventListener("click", () => {
                        this.mouseX = 0;
                        this.mouseY = 0;
                    });
                }

                // 鏇存柊鏄熺┖
                update(time) {
                    // 璁＄畻鏃堕棿宸紝纭繚鍔ㄧ敾閫熷害涓€鑷?                    const deltaTime = time - this.lastTime;
                    this.lastTime = time;

                    // 闄愬埗閫熷害锛岄伩鍏嶈繃蹇?                    const effectiveSpeed = this.speed * (deltaTime / 16);

                    // 鏇存柊鎵€鏈夋槦鏄?                    for (const star of this.stars) {
                        star.update(
                            effectiveSpeed,
                            this.mouseX,
                            this.mouseY,
                            this.mouseControl,
                        );
                    }
                }

                // 缁樺埗鏄熺┖
                draw() {
                    // 娓呴櫎鐢诲竷浣嗕繚鎸侀€忔槑鑳屾櫙
                    ctx.clearRect(0, 0, canvas.width, canvas.height);

                    // 缁樺埗鎵€鏈夋槦鏄?                    for (const star of this.stars) {
                        star.draw(ctx, this.showTrails);
                    }
                }

                // 鍔ㄧ敾寰幆
                animate(time) {
                    this.update(time);
                    this.draw();
                    this.animationId = requestAnimationFrame(
                        this.animate.bind(this),
                    );
                }

                // 寮€濮嬪姩鐢?                start() {
                    this.stop();
                    this.lastTime = performance.now();
                    this.animationId = requestAnimationFrame(
                        this.animate.bind(this),
                    );
                }

                // 鍋滄鍔ㄧ敾
                stop() {
                    if (this.animationId) {
                        cancelAnimationFrame(this.animationId);
                        this.animationId = null;
                    }
                }
            }

            // 鍒濆鍖栨槦绌?- 浣跨敤鍏ㄥ眬鍙橀噺浠ヤ究涓婚鍒囨崲鏃跺彲浠ヨ闂?            window.starfield = new Starfield();
            window.starfield.start();

            // 鐧诲綍绯荤粺鐩稿叧鍔熻兘
            document.addEventListener("DOMContentLoaded", function () {
                // 鐧诲綍妯℃€佹鎺у埗
                const loginModal = document.getElementById("login-modal");
                const registerModal = document.getElementById("register-modal");
                const avatarModal = document.getElementById("avatar-modal");
                const createPostModal =
                    document.getElementById("create-post-modal");

                // 鏄剧ず鐧诲綍妯℃€佹
                document
                    .getElementById("login-btn")
                    .addEventListener("click", function () {
                        showModal(loginModal);
                    });

                // 鏄剧ず娉ㄥ唽妯℃€佹
                document
                    .getElementById("register-btn")
                    .addEventListener("click", function () {
                        showModal(registerModal);
                    });

                // 璺宠浆鍒颁釜浜洪〉闈?                document
                    .getElementById("user-avatar")
                    .addEventListener("click", function () {
                        window.location.href = "user_profile.html";
                    });

                // 鍦ㄧ敤鎴峰悕鏃佽竟娣诲姞璁剧疆鎸夐挳鐢ㄤ簬淇敼澶村儚
                const userInfoDiv =
                    document.getElementById("username-display").parentElement;
                const settingsButton = document.createElement("button");
                settingsButton.id = "avatar-settings-btn";
                settingsButton.className =
                    "text-xs text-gray-400 hover:text-royal-gold mr-2";
                settingsButton.innerHTML = '<i class="fas fa-cog"></i>';
                settingsButton.style.display = "inline-block";
                settingsButton.onclick = function (e) {
                    e.stopPropagation(); // 闃绘浜嬩欢鍐掓场
                    showModal(avatarModal);
                };
                userInfoDiv.insertBefore(
                    settingsButton,
                    userInfoDiv.firstChild,
                );

                // 鏄剧ず鍙戝笘妯℃€佹
                document
                    .getElementById("create-post-btn")
                    .addEventListener("click", function () {
                        // 妫€鏌ユ槸鍚︾櫥褰?                        if (localStorage.getItem("isLoggedIn") === "true") {
                            showModal(createPostModal);
                        } else {
                            showModal(loginModal);
                            alert("璇峰厛鐧诲綍鍚庡啀鍙戝笘");
                        }
                    });

                // 鍏抽棴妯℃€佹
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
                        registerModal.classList.remove(
                            "opacity-100",
                            "visible",
                        );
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

                // 妯℃€佹鍒囨崲
                const switchToRegister =
                    document.getElementById("switch-to-register");
                const switchToLogin =
                    document.getElementById("switch-to-login");

                if (switchToRegister && loginModal && registerModal) {
                    switchToRegister.addEventListener("click", function () {
                        // 鍏堥殣钘忕櫥褰曟ā鎬佹
                        loginModal.classList.remove("opacity-100", "visible");
                        loginModal.classList.add("opacity-0", "invisible");
                        const loginContent = loginModal.querySelector("div");
                        if (loginContent) {
                            loginContent.classList.remove("scale-100");
                            loginContent.classList.add("scale-95");
                        }

                        // 鐒跺悗鏄剧ず娉ㄥ唽妯℃€佹
                        setTimeout(() => {
                            registerModal.classList.remove(
                                "opacity-0",
                                "invisible",
                            );
                            registerModal.classList.add(
                                "opacity-100",
                                "visible",
                            );
                            const registerContent =
                                registerModal.querySelector("div");
                            if (registerContent) {
                                registerContent.classList.remove("scale-95");
                                registerContent.classList.add("scale-100");
                            }
                        }, 150);
                    });
                }

                if (switchToLogin && loginModal && registerModal) {
                    switchToLogin.addEventListener("click", function () {
                        // 鍏堥殣钘忔敞鍐屾ā鎬佹
                        registerModal.classList.remove(
                            "opacity-100",
                            "visible",
                        );
                        registerModal.classList.add("opacity-0", "invisible");
                        const registerContent =
                            registerModal.querySelector("div");
                        if (registerContent) {
                            registerContent.classList.remove("scale-100");
                            registerContent.classList.add("scale-95");
                        }

                        // 鐒跺悗鏄剧ず鐧诲綍妯℃€佹
                        setTimeout(() => {
                            loginModal.classList.remove(
                                "opacity-0",
                                "invisible",
                            );
                            loginModal.classList.add("opacity-100", "visible");
                            const loginContent =
                                loginModal.querySelector("div");
                            if (loginContent) {
                                loginContent.classList.remove("scale-95");
                                loginContent.classList.add("scale-100");
                            }
                        }, 150);
                    });
                }

                // 澶村儚鍙栨秷鎸夐挳
                document
                    .getElementById("cancel-avatar")
                    .addEventListener("click", function () {
                        hideModal(avatarModal);
                    });

                // 鍙戝笘鍙栨秷鎸夐挳
                document
                    .getElementById("cancel-create-post")
                    .addEventListener("click", function () {
                        hideModal(createPostModal);
                    });

                // 鐧诲綍琛ㄥ崟鎻愪氦 - 绠€鍖栭€昏緫纭繚鎴愬姛
                const loginForm = document.getElementById("login-form");
                if (loginForm) {
                    loginForm.addEventListener("submit", async function (e) {
                        e.preventDefault();
                        const username = document
                            .getElementById("login-username")
                            .value.trim();
                        const password =
                            document.getElementById("login-password").value;
                        if (!username || !password) {
                            showToast("璇疯緭鍏ョ敤鎴峰悕鍜屽瘑鐮?);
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
                                showToast(result.message || "鐧诲綍澶辫触");
                                return;
                            }
                            localStorage.setItem("isLoggedIn", "true");
                            localStorage.setItem(
                                "username",
                                result.user.username,
                            );
                            localStorage.setItem(
                                "avatar",
                                localStorage.getItem("avatar") ||
                                    "../assets/images/npc_card.jpg",
                            );
                            updateUserInterface();
                            hideModal(loginModal);
                            showToast("鐧诲綍鎴愬姛");
                        } catch {
                            showToast("鏃犳硶杩炴帴鍚庣鏈嶅姟锛岃纭鏈嶅姟宸插惎鍔?);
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
                        const password =
                            document.getElementById("register-password").value;
                        const confirmPassword =
                            document.getElementById("register-confirm").value ||
                            document.getElementById("register-confirm-password")
                                ?.value;
                        if (!username || !email || !password) {
                            showToast("璇峰畬鏁村～鍐欐敞鍐屼俊鎭?);
                            return;
                        }
                        if (password !== confirmPassword) {
                            showToast("涓ゆ瀵嗙爜杈撳叆涓嶄竴鑷?);
                            return;
                        }
                        if (password.length < 6) {
                            showToast("瀵嗙爜鑷冲皯 6 浣?);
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
                                showToast(result.message || "娉ㄥ唽澶辫触");
                                return;
                            }
                            showToast("娉ㄥ唽鎴愬姛锛岃鐧诲綍");
                            hideModal(registerModal);
                            showModal(loginModal);
                            document.getElementById("login-username").value =
                                username;
                        } catch {
                            showToast("鏃犳硶杩炴帴鍚庣鏈嶅姟锛岃纭鏈嶅姟宸插惎鍔?);
                        }
                    });
                }

                document
                    .getElementById("logout-btn")
                    .addEventListener("click", function () {
                        localStorage.setItem("isLoggedIn", "false");
                        localStorage.removeItem("username");
                        localStorage.removeItem("avatar");

                        // 鏇存柊UI鏄剧ず
                        updateUserInterface();
                        showToast("宸查€€鍑虹櫥褰?);
                    });

                // 澶村儚涓婁紶
                document
                    .getElementById("avatar-upload")
                    .addEventListener("change", function (e) {
                        // 杩欓噷鍙槸妯℃嫙澶村儚涓婁紶鎴愬姛
                        if (e.target.files.length > 0) {
                            const avatarPath = "../assets/icons/badge.png"; // 妯℃嫙澶村儚璺緞
                            localStorage.setItem("avatar", avatarPath);
                            document.getElementById("user-avatar").src =
                                avatarPath;
                            document.getElementById("avatar-preview").src =
                                avatarPath;
                            showToast("澶村儚涓婁紶鎴愬姛锛?);
                        }
                    });

                // 澶村儚閫夐」閫夋嫨
                const avatarOptions =
                    document.querySelectorAll("[data-avatar]");
                avatarOptions.forEach((option) => {
                    option.addEventListener("click", function () {
                        const avatarPath = this.getAttribute("data-avatar");
                        document.getElementById("avatar-preview").src =
                            avatarPath;

                        // 绉婚櫎鎵€鏈夐€夐」鐨勯€変腑鐘舵€?                        avatarOptions.forEach((opt) =>
                            opt.classList.remove("border-royal-gold"),
                        );
                        avatarOptions.forEach((opt) =>
                            opt.classList.add("border-transparent"),
                        );

                        // 娣诲姞褰撳墠閫夐」鐨勯€変腑鐘舵€?                        this.classList.remove("border-transparent");
                        this.classList.add("border-royal-gold");
                    });
                });

                // 淇濆瓨澶村儚
                document
                    .getElementById("save-avatar")
                    .addEventListener("click", function () {
                        const newAvatar =
                            document.getElementById("avatar-preview").src;
                        localStorage.setItem("avatar", newAvatar);
                        document.getElementById("user-avatar").src = newAvatar;

                        hideModal(avatarModal);
                        showToast("澶村儚鏇存柊鎴愬姛锛?);
                    });

                // 鍙戝笘琛ㄥ崟鎻愪氦
                document
                    .getElementById("create-post-form")
                    .addEventListener("submit", async function (e) {
                        e.preventDefault();
                        const title = document
                            .getElementById("post-title")
                            .value.trim();
                        const category =
                            document.getElementById("post-category").value;
                        const content = document
                            .getElementById("post-content")
                            .value.trim();
                        const author = localStorage.getItem("username");
                        if (!title || !category || !content || !author) {
                            showToast("璇峰～鍐欏畬鏁寸殑璇濋淇℃伅");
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
                                showToast(result.message || "鍙戝竷澶辫触");
                                return;
                            }
                            hideModal(createPostModal);
                            this.reset();
                            await loadPosts();
                            showToast("璇濋鍙戝竷鎴愬姛");
                        } catch {
                            showToast("鏃犳硶杩炴帴鍚庣鏈嶅姟锛岃纭鏈嶅姟宸插惎鍔?);
                        }
                    });

                function showModal(modal) {
                    modal.classList.remove("opacity-0", "invisible");
                    modal.classList.add("opacity-100", "visible");

                    // 涓烘ā鎬佹鍐呯殑鍏冪礌娣诲姞鍔ㄧ敾
                    const modalContent = modal.querySelector("div");
                    if (modalContent) {
                        modalContent.classList.remove("scale-95");
                        modalContent.classList.add("scale-100");
                    }

                    // 绂佹鑳屾櫙婊氬姩
                    document.body.style.overflow = "hidden";
                }

                // 杈呭姪鍑芥暟锛氶殣钘忔ā鎬佹
                function hideModal(modal) {
                    modal.classList.remove("opacity-100", "visible");
                    modal.classList.add("opacity-0", "invisible");

                    // 閲嶇疆妯℃€佹鍐呯殑鍏冪礌鍔ㄧ敾
                    const modalContent = modal.querySelector("div");
                    if (modalContent) {
                        modalContent.classList.remove("scale-100");
                        modalContent.classList.add("scale-95");
                    }

                    // 鍏佽鑳屾櫙婊氬姩
                    document.body.style.overflow = "auto";
                }

                // 杈呭姪鍑芥暟锛氭洿鏂扮敤鎴风晫闈?- 鍏煎澶氱ID鍛藉悕
                function updateUserInterface() {
                    const isLoggedIn =
                        localStorage.getItem("isLoggedIn") === "true";
                    const username = localStorage.getItem("username");
                    const avatar =
                        localStorage.getItem("avatar") ||
                        "../assets/images/npc_card.jpg";
                    const userSection = document.getElementById("user-area");
                    const guestSection = document.getElementById("guest-area");
                    if (isLoggedIn && username) {
                        if (userSection) userSection.classList.remove("hidden");
                        if (guestSection) guestSection.classList.add("hidden");
                        const usernameDisplay =
                            document.getElementById("username-display");
                        if (usernameDisplay)
                            usernameDisplay.textContent = username;
                        const userAvatar =
                            document.getElementById("user-avatar");
                        if (userAvatar) userAvatar.src = avatar;
                    } else {
                        if (userSection) userSection.classList.add("hidden");
                        if (guestSection)
                            guestSection.classList.remove("hidden");
                    }
                }

                function showToast(message) {
                    // 妫€鏌ユ槸鍚﹀凡瀛樺湪toast鍏冪礌锛屽鏋滄湁鍒欑Щ闄?                    const existingToast = document.querySelector(
                        ".toast-notification",
                    );
                    if (existingToast) {
                        existingToast.remove();
                    }

                    // 鍒涘缓toast鍏冪礌
                    const toast = document.createElement("div");
                    toast.className =
                        "toast-notification fixed top-4 right-4 bg-royal-gold text-dark px-6 py-3 rounded-lg shadow-xl transform translate-x-full opacity-0 transition-all duration-300 z-50 font-bold";
                    toast.textContent = message;
                    document.body.appendChild(toast);

                    // 鏄剧ずtoast
                    setTimeout(() => {
                        toast.classList.remove("translate-x-full", "opacity-0");
                        toast.classList.add("translate-x-0", "opacity-100");
                    }, 10);

                    // 3绉掑悗闅愯棌toast
                    setTimeout(() => {
                        toast.classList.remove("translate-x-0", "opacity-100");
                        toast.classList.add("translate-x-full", "opacity-0");

                        // 鍔ㄧ敾缁撴潫鍚庣Щ闄ゅ厓绱?                        setTimeout(() => {
                            if (document.body.contains(toast)) {
                                document.body.removeChild(toast);
                            }
                        }, 300);
                    }, 3000);
                }

                // 鍒濆鍖栫敤鎴风晫闈?                updateUserInterface();

                // 绉婚櫎涓婚鍒囨崲鐩稿叧鐨刲ocalStorage椤?
                // 纭繚鏄熺┖鐗规晥姝ｅ父杩愯
                if (window.starfield) {
                    window.starfield.stop();
                    window.starfield.start();
                }

                // 鍔犺浇甯栧瓙鍒楄〃鐨勫嚱鏁?                function loadPosts() {
                    return fetch("/api/posts")
                        .then((resp) => resp.json())
                        .then((result) => {
                            if (result.status !== "success") {
                                throw new Error(result.message || "鍔犺浇甯栧瓙澶辫触");
                            }
                            const posts = Array.isArray(result.data)
                                ? result.data
                                : [];
                            const trendingSection =
                                document.getElementById("trending");
                            const postContainer =
                                trendingSection?.querySelector(".grid");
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
                                const safeTitle = String(
                                    post.title || "",
                                ).replace(/[<>]/g, "");
                                const safeContent = String(
                                    post.content || "",
                                ).replace(/[<>]/g, "");
                                const safeAuthor = String(
                                    post.author || "",
                                ).replace(/[<>]/g, "");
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
                            showToast("鍔犺浇甯栧瓙澶辫触锛岃妫€鏌ュ悗绔槸鍚﹀惎鍔?);
                        });
                }

                // 椤甸潰鍔犺浇鏃跺姞杞藉笘瀛?                loadPosts();

                // 娣诲姞婊氬姩鏁堟灉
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
                                    top: targetElement.offsetTop - 80, // 鑰冭檻瀵艰埅鏍忛珮搴?                                    behavior: "smooth",
                                });
                            }
                        }
                    });
                });

                // 鎼滅储鍔熻兘瀹炵幇
                const searchInput = document.querySelector(
                    'input[type="search"]',
                );
                const searchButton = document.querySelector(".search-button");

                function performSearch(query) {
                    if (!query.trim()) {
                        // 濡傛灉鎼滅储妗嗕负绌猴紝鏄剧ず鎵€鏈夊笘瀛?                        document
                            .querySelectorAll(".forum-post")
                            .forEach((post) => {
                                post.style.display = "block";
                            });
                        return;
                    }

                    query = query.toLowerCase();
                    let hasResults = false;

                    // 鎼滅储甯栧瓙鏍囬鍜屽唴瀹?                    document.querySelectorAll(".forum-post").forEach((post) => {
                        const title =
                            post
                                .querySelector("h5, h3")
                                ?.textContent.toLowerCase() || "";
                        const content =
                            post
                                .querySelector("p")
                                ?.textContent.toLowerCase() || "";
                        const author =
                            post
                                .querySelector("h4, .font-semibold")
                                ?.textContent.toLowerCase() || "";
                        const category =
                            post.getAttribute("data-category")?.toLowerCase() ||
                            "";

                        // 妫€鏌ユ槸鍚﹀尮閰?                        const isMatch =
                            title.includes(query) ||
                            content.includes(query) ||
                            author.includes(query) ||
                            category.includes(query);

                        post.style.display = isMatch ? "block" : "none";
                        if (isMatch) hasResults = true;
                    });

                    // 鏄剧ず/闅愯棌鏃犵粨鏋滄彁绀?                    // reuse trendingSection
                    const noResultsMessage = document.createElement("div");
                    noResultsMessage.className =
                        "no-results-message text-center py-8 text-gray-400";
                    noResultsMessage.innerHTML = `<i class="fas fa-search-minus mr-2"></i>鏈壘鍒颁笌"${query}"鐩稿叧鐨勫唴瀹筦;

                    // 绉婚櫎鏃х殑鎻愮ず淇℃伅
                    const existingMessage = trendingSection.querySelector(
                        ".no-results-message",
                    );
                    if (existingMessage) {
                        trendingSection.removeChild(existingMessage);
                    }

                    // 娣诲姞鏂扮殑鎻愮ず淇℃伅锛堝鏋滄病鏈夌粨鏋滐級
                    if (!hasResults) {
                        trendingSection.appendChild(noResultsMessage);
                    }
                }

                // 鎼滅储鎸夐挳鐐瑰嚮浜嬩欢
                if (searchButton) {
                    searchButton.addEventListener("click", function () {
                        const query = searchInput?.value || "";
                        performSearch(query);
                    });
                }

                // 鍥炶溅閿悳绱?                if (searchInput) {
                    searchInput.addEventListener("keypress", function (e) {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            performSearch(this.value);
                        }
                    });

                    // 鎼滅储妗嗘竻绌烘椂鎭㈠鏄剧ず鎵€鏈夊笘瀛?                    searchInput.addEventListener("input", function () {
                        if (!this.value.trim()) {
                            document
                                .querySelectorAll(".forum-post")
                                .forEach((post) => {
                                    post.style.display = "block";
                                });

                            // 绉婚櫎鏃犵粨鏋滄彁绀?                            const existingMessage = document.querySelector(
                                ".no-results-message",
                            );
                            if (existingMessage) {
                                existingMessage.remove();
                            }
                        }
                    });
                }

                // 鍒嗙被绛涢€夊姛鑳?                const categoryItems =
                    document.querySelectorAll(".category-item");
                const forumPosts = document.querySelectorAll(".forum-post");

                if (categoryItems.length > 0 && forumPosts.length > 0) {
                    categoryItems.forEach((item) => {
                        item.addEventListener("click", function (e) {
                            e.preventDefault();

                            // 绉婚櫎鎵€鏈夊垎绫婚」鐨勬椿璺冪姸鎬?                            categoryItems.forEach((cat) =>
                                cat.classList.remove(
                                    "bg-royal-gold/10",
                                    "border-l-4",
                                    "border-royal-gold",
                                ),
                            );

                            // 娣诲姞褰撳墠鍒嗙被椤圭殑娲昏穬鐘舵€?                            this.classList.add(
                                "bg-royal-gold/10",
                                "border-l-4",
                                "border-royal-gold",
                            );

                            const selectedCategory =
                                this.getAttribute("data-category");

                            // 婊氬姩鍒扮儹闂ㄨ璁哄尯鍩?                            const trendingSection =
                                document.getElementById("trending");
                            if (trendingSection) {
                                window.scrollTo({
                                    top: trendingSection.offsetTop - 80,
                                    behavior: "smooth",
                                });
                            }

                            // 鍒涘缓鍒嗙被鏄犲皠鍏崇郴锛岀敤浜庡尮閰嶄笉鍚屽垎绫诲悕绉?                            const categoryMapping = {
                                榄旀硶鐞嗚鐮旂┒: ["榄旀硶鐮旂┒", "鐞嗚"],
                                鍜掕涓庨瓟娉曞疄璺? ["鍜掕", "瀹炶返"],
                                榄旇嵂瀛︿氦娴? ["榄旇嵂"],
                                绁炲鍔ㄧ墿鐮旂┒: ["鍔ㄧ墿"],
                                瀛︿範蹇冨緱鍒嗕韩: ["瀛︿範蹇冨緱", "缁忛獙浜ゆ祦"],
                            };

                            // 鑾峰彇褰撳墠鍒嗙被瀵瑰簲鐨勫尮閰嶅叧閿瘝
                            const keywords =
                                categoryMapping[selectedCategory] || [];

                            // 娣诲姞鍔犺浇鎻愮ず
                            const loadingIndicator =
                                document.createElement("div");
                            loadingIndicator.className =
                                "text-center py-8 text-royal-gold";
                            loadingIndicator.innerHTML =
                                '<i class="fas fa-spinner fa-spin mr-2"></i>姝ｅ湪鍔犺浇鍒嗙被鍐呭...';

                            // 淇濆瓨鐑棬璁ㄨ鐨勬爣棰橈紝浠ヤ究绋嶅悗鎭㈠
                            const trendingTitle =
                                trendingSection.querySelector("h3");
                            const originalTitle = trendingTitle.textContent;

                            // 涓存椂鏇挎崲涓哄姞杞界姸鎬?                            trendingTitle.textContent = `姝ｅ湪鏌ョ湅: ${selectedCategory}`;

                            // 闅愯棌鎵€鏈夊笘瀛愬苟娣诲姞鍔ㄧ敾鏁堟灉
                            forumPosts.forEach((post, index) => {
                                setTimeout(() => {
                                    post.style.opacity = "0";
                                    post.style.transform = "translateY(20px)";
                                    post.style.transition =
                                        "opacity 0.3s ease, transform 0.3s ease";
                                }, index * 30);
                            });

                            // 寤惰繜鍚庢墽琛岀瓫閫夐€昏緫
                            setTimeout(() => {
                                // 鏍规嵁鍏抽敭璇嶇瓫閫夊笘瀛?                                let hasVisiblePosts = false;

                                forumPosts.forEach((post) => {
                                    const postCategory =
                                        post.getAttribute("data-category");

                                    // 妫€鏌ュ笘瀛愬垎绫绘槸鍚﹀寘鍚换浣曞尮閰嶅叧閿瘝
                                    const isMatch = keywords.some(
                                        (keyword) =>
                                            postCategory &&
                                            postCategory.includes(keyword),
                                    );

                                    // 鏄剧ず鍖归厤鐨勫笘瀛愶紝闅愯棌涓嶅尮閰嶇殑
                                    if (isMatch) {
                                        post.style.display = "block";
                                        hasVisiblePosts = true;
                                    } else {
                                        post.style.display = "none";
                                    }
                                });

                                // 濡傛灉娌℃湁鍖归厤鐨勫笘瀛愶紝鏄剧ず鎻愮ず淇℃伅
                                const noPostsMessage =
                                    trendingSection.querySelector(
                                        ".no-posts-message",
                                    );
                                if (!hasVisiblePosts && !noPostsMessage) {
                                    const message =
                                        document.createElement("div");
                                    message.className =
                                        "no-posts-message text-center py-8 text-gray-400";
                                    message.innerHTML = `<i class="fas fa-search-minus mr-2"></i>璇ュ垎绫讳笅鏆傛棤璁ㄨ鍐呭`;
                                    trendingSection.appendChild(message);
                                } else if (hasVisiblePosts && noPostsMessage) {
                                    noPostsMessage.remove();
                                }

                                // 鎭㈠鏍囬
                                trendingTitle.textContent = originalTitle;

                                // 涓哄彲瑙佺殑甯栧瓙娣诲姞鍏ュ満鍔ㄧ敾
                                const visiblePosts =
                                    trendingSection.querySelectorAll(
                                        '.forum-post[style*="display: block"]',
                                    );
                                visiblePosts.forEach((post, index) => {
                                    setTimeout(() => {
                                        post.style.opacity = "1";
                                        post.style.transform = "translateY(0)";
                                    }, index * 50);
                                });
                            }, 300);

                            // 楂樹寒鏄剧ず鍒嗙被鏍囬
                            const categoriesSection =
                                document.getElementById("categories");
                            if (categoriesSection) {
                                const categoriesTitle =
                                    categoriesSection.querySelector("h3");
                                if (categoriesTitle) {
                                    categoriesTitle.classList.add("text-xl");
                                    categoriesTitle.classList.add(
                                        "text-royal-gold",
                                    );
                                    setTimeout(() => {
                                        categoriesTitle.classList.remove(
                                            "text-xl",
                                        );
                                        categoriesTitle.classList.remove(
                                            "text-royal-gold",
                                        );
                                    }, 500);
                                }
                            }

                            // 娣诲姞鏌ョ湅鍏ㄩ儴鎸夐挳
                            let viewAllButton =
                                trendingSection.querySelector(
                                    ".view-all-button",
                                );
                            if (!viewAllButton) {
                                viewAllButton =
                                    document.createElement("button");
                                viewAllButton.className =
                                    "view-all-button btn btn-outline-royal-gold mt-6 mb-4 float-right";
                                viewAllButton.innerHTML =
                                    '<i class="fas fa-list-ul mr-2"></i>鏌ョ湅鍏ㄩ儴璁ㄨ';

                                // 鎻掑叆鍒扮儹闂ㄨ璁烘爣棰樹笅鏂?                                const firstChild =
                                    trendingSection.firstElementChild;
                                trendingSection.insertBefore(
                                    viewAllButton,
                                    firstChild.nextElementSibling,
                                );

                                // 娣诲姞鐐瑰嚮浜嬩欢
                                viewAllButton.addEventListener(
                                    "click",
                                    function () {
                                        // 绉婚櫎鎵€鏈夊垎绫婚」鐨勬椿璺冪姸鎬?                                        categoryItems.forEach((item) => {
                                            item.classList.remove("active");
                                        });

                                        // 闅愯棌鏌ョ湅鍏ㄩ儴鎸夐挳
                                        viewAllButton.style.display = "none";

                                        // 鏄剧ず鎵€鏈夊笘瀛愬苟娣诲姞鍔ㄧ敾鏁堟灉
                                        forumPosts.forEach((post) => {
                                            post.style.display = "block";
                                        });

                                        // 鍔ㄧ敾鏁堟灉
                                        forumPosts.forEach((post, index) => {
                                            setTimeout(() => {
                                                post.style.opacity = "0";
                                                post.style.transform =
                                                    "translateY(20px)";

                                                setTimeout(() => {
                                                    post.style.opacity = "1";
                                                    post.style.transform =
                                                        "translateY(0)";
                                                }, 150);
                                            }, index * 50);
                                        });

                                        // 绉婚櫎鏃犲唴瀹规彁绀?                                        const noPostsMessage =
                                            trendingSection.querySelector(
                                                ".no-posts-message",
                                            );
                                        if (noPostsMessage) {
                                            noPostsMessage.remove();
                                        }

                                        // 鏇存柊鏍囬
                                        trendingTitle.textContent =
                                            originalTitle;
                                    },
                                );
                            } else {
                                // 濡傛灉宸茬粡瀛樺湪锛岀‘淇濆畠鏄剧ず
                                viewAllButton.style.display = "block";
                            }
                        });
                    });
                }
            });
