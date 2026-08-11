const profileController = {

    render: async () => {

        const container =
            document.getElementById(
                'view-profile'
            );


        // ============================================
        // LOAD SAVED SETTINGS
        // ============================================

        const isDark =
            localStorage.getItem(
                'nexora_theme'
            ) === 'dark';


        const remindersEnabled =
            localStorage.getItem(
                'nexora_reminders'
            ) === 'true';


        const studyGoal =
            localStorage.getItem(
                'nexora_daily_goal'
            ) || '4';


        // ============================================
        // PROFILE UI
        // ============================================

        container.innerHTML = `

            <!-- PROFILE HEADER -->

            <div
                class="profile-header card"
                style="
                    text-align:center;
                    padding:40px 20px;
                    background:
                        linear-gradient(
                            135deg,
                            var(--primary) 0%,
                            var(--secondary) 100%
                        );
                    color:white;
                "
            >

                <div
                    style="
                        width:80px;
                        height:80px;
                        background-color:
                            rgba(255,255,255,0.2);
                        border-radius:50%;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        margin:0 auto 16px auto;
                        font-size:32px;
                        font-weight:bold;
                        border:
                            2px solid
                            rgba(255,255,255,0.5);
                    "
                >
                    G
                </div>


                <h1
                    style="
                        color:white;
                        margin:0;
                    "
                >
                    Guru
                </h1>


                <p
                    style="
                        opacity:0.8;
                        margin-top:4px;
                        font-size:14px;
                    "
                >
                    Dedicated Learner
                </p>

            </div>


            <!-- ====================================== -->
            <!-- PREFERENCES -->
            <!-- ====================================== -->

            <h3
                class="text-muted"
                style="
                    margin:24px 0 12px 0;
                    font-size:14px;
                    padding-left:8px;
                "
            >
                PREFERENCES
            </h3>


            <div
                class="card"
                style="
                    padding:0;
                    overflow:hidden;
                "
            >

                <!-- STUDY REMINDERS -->

                <div
                    style="
                        padding:16px;
                        border-bottom:
                            1px solid
                            var(--border-color);
                        display:flex;
                        justify-content:
                            space-between;
                        align-items:center;
                    "
                >

                    <div
                        style="
                            display:flex;
                            align-items:center;
                            gap:12px;
                        "
                    >

                        <i
                            class="ph ph-bell"
                            style="
                                font-size:20px;
                                color:
                                    var(--primary);
                            "
                        ></i>


                        <div>

                            <div
                                style="
                                    font-weight:600;
                                "
                            >
                                Study Reminders
                            </div>

                            <div
                                class="text-muted"
                                style="
                                    font-size:12px;
                                "
                            >
                                Get notified for daily tasks
                            </div>

                        </div>

                    </div>


                    <label
                        class="toggle-switch"
                        style="
                            position:relative;
                            display:inline-block;
                            width:44px;
                            height:24px;
                        "
                    >

                        <input
                            type="checkbox"
                            id="setting-reminders"
                            ${remindersEnabled ? 'checked' : ''}
                            onchange="
                                profileController
                                .toggleReminders(
                                    this.checked
                                )
                            "
                            style="
                                opacity:0;
                                width:0;
                                height:0;
                            "
                        >

                        <span
                            class="slider"
                            style="
                                position:absolute;
                                cursor:pointer;
                                top:0;
                                left:0;
                                right:0;
                                bottom:0;
                                background-color:
                                    var(--border-color);
                                transition:.4s;
                                border-radius:24px;
                            "
                        ></span>

                    </label>

                </div>


                <!-- DAILY STUDY GOAL -->

                <div
                    style="
                        padding:16px;
                        display:flex;
                        justify-content:
                            space-between;
                        align-items:center;
                    "
                >

                    <div
                        style="
                            display:flex;
                            align-items:center;
                            gap:12px;
                        "
                    >

                        <i
                            class="ph ph-target"
                            style="
                                font-size:20px;
                                color:
                                    var(--primary);
                            "
                        ></i>


                        <div>

                            <div
                                style="
                                    font-weight:600;
                                "
                            >
                                Daily Study Goal
                            </div>

                            <div
                                class="text-muted"
                                style="
                                    font-size:12px;
                                "
                            >
                                Tasks per day
                            </div>

                        </div>

                    </div>


                    <select
                        id="daily-goal-select"
                        onchange="
                            profileController
                            .saveDailyGoal(
                                this.value
                            )
                        "
                        style="
                            padding:8px 12px;
                            border-radius:8px;
                            border:
                                1px solid
                                var(--border-color);
                            background:
                                var(--bg-card);
                            color:
                                var(--text-main);
                            font-weight:600;
                        "
                    >

                        <option
                            value="2"
                            ${studyGoal === '2'
                                ? 'selected'
                                : ''}
                        >
                            2 Tasks
                        </option>

                        <option
                            value="3"
                            ${studyGoal === '3'
                                ? 'selected'
                                : ''}
                        >
                            3 Tasks
                        </option>

                        <option
                            value="4"
                            ${studyGoal === '4'
                                ? 'selected'
                                : ''}
                        >
                            4 Tasks
                        </option>

                        <option
                            value="5"
                            ${studyGoal === '5'
                                ? 'selected'
                                : ''}
                        >
                            5 Tasks
                        </option>

                        <option
                            value="6"
                            ${studyGoal === '6'
                                ? 'selected'
                                : ''}
                        >
                            6 Tasks
                        </option>

                        <option
                            value="8"
                            ${studyGoal === '8'
                                ? 'selected'
                                : ''}
                        >
                            8 Tasks
                        </option>

                        <option
                            value="10"
                            ${studyGoal === '10'
                                ? 'selected'
                                : ''}
                        >
                            10 Tasks
                        </option>

                    </select>

                </div>

            </div>


            <!-- ====================================== -->
            <!-- SETTINGS -->
            <!-- ====================================== -->

            <h3
                class="text-muted"
                style="
                    margin:24px 0 12px 0;
                    font-size:14px;
                    padding-left:8px;
                "
            >
                SETTINGS
            </h3>


            <div
                class="card"
                style="
                    padding:0;
                    overflow:hidden;
                "
            >

                <div
                    style="
                        padding:16px;
                        display:flex;
                        justify-content:
                            space-between;
                        align-items:center;
                    "
                >

                    <div
                        style="
                            display:flex;
                            align-items:center;
                            gap:12px;
                        "
                    >

                        <i
                            class="ph ph-moon"
                            style="
                                font-size:20px;
                                color:
                                    var(--primary);
                            "
                        ></i>


                        <div>

                            <div
                                style="
                                    font-weight:600;
                                "
                            >
                                Dark Mode
                            </div>

                            <div
                                class="text-muted"
                                style="
                                    font-size:12px;
                                "
                            >
                                Toggle dark appearance
                            </div>

                        </div>

                    </div>


                    <label
                        class="toggle-switch"
                        style="
                            position:relative;
                            display:inline-block;
                            width:44px;
                            height:24px;
                        "
                    >

                        <input
                            type="checkbox"
                            id="setting-darkmode"
                            ${isDark ? 'checked' : ''}
                            onchange="
                                profileController
                                .toggleDarkMode(
                                    this.checked
                                )
                            "
                            style="
                                opacity:0;
                                width:0;
                                height:0;
                            "
                        >

                        <span
                            class="slider"
                            style="
                                position:absolute;
                                cursor:pointer;
                                top:0;
                                left:0;
                                right:0;
                                bottom:0;
                                background-color:
                                    var(--border-color);
                                transition:.4s;
                                border-radius:24px;
                            "
                        ></span>

                    </label>

                </div>

            </div>


            <!-- ====================================== -->
            <!-- ABOUT -->
            <!-- ====================================== -->

            <h3
                class="text-muted"
                style="
                    margin:24px 0 12px 0;
                    font-size:14px;
                    padding-left:8px;
                "
            >
                ABOUT APP
            </h3>


            <div
                class="card"
                style="
                    padding:16px;
                "
            >

                <div
                    style="
                        display:flex;
                        justify-content:
                            space-between;
                        align-items:center;
                        margin-bottom:12px;
                    "
                >

                    <div
                        style="
                            font-weight:600;
                        "
                    >
                        Nexora
                    </div>

                    <div
                        class="text-muted"
                        style="
                            font-size:14px;
                        "
                    >
                        Version 1.0
                    </div>

                </div>


                <p
                    class="text-muted"
                    style="
                        font-size:14px;
                    "
                >
                    A premium, modern study-planning
                    application designed to help you
                    stay consistent and achieve your goals.
                </p>

                <div
                    style="
                        margin-top:16px;
                        padding-top:16px;
                        border-top:1px solid var(--border-color);
                        text-align:center;
                    "
                >
                    <div
                        class="text-muted"
                        style="
                            font-size:12px;
                            margin-bottom:4px;
                        "
                    >
                        Built by
                    </div>
                    <div
                        style="
                            color:var(--primary);
                            font-weight:700;
                            font-size:15px;
                            margin-bottom:6px;
                            letter-spacing:0.5px;
                        "
                    >
                        Bimba K
                    </div>
                    <div
                        class="text-muted"
                        style="
                            font-size:12px;
                        "
                    >
                        Made with ❤️ for consistent learning
                    </div>
                </div>

            </div>


            <!-- ====================================== -->
            <!-- SLIDER STYLE -->
            <!-- ====================================== -->

            <style>

                .slider:before {

                    position:absolute;

                    content:"";

                    height:18px;

                    width:18px;

                    left:3px;

                    bottom:3px;

                    background-color:white;

                    transition:.4s;

                    border-radius:50%;

                    box-shadow:
                        0 2px 4px
                        rgba(0,0,0,0.2);

                }


                input:checked + .slider {

                    background-color:
                        var(--primary);

                }


                input:checked + .slider:before {

                    transform:
                        translateX(20px);

                }

            </style>

        `;

    },


    // ====================================================
    // DARK MODE
    // ====================================================

    toggleDarkMode: (isDark) => {

        if (isDark) {

            document.documentElement
                .setAttribute(
                    'data-theme',
                    'dark'
                );

            localStorage.setItem(
                'nexora_theme',
                'dark'
            );

        } else {

            document.documentElement
                .removeAttribute(
                    'data-theme'
                );

            localStorage.setItem(
                'nexora_theme',
                'light'
            );

        }


        app.showToast(
            isDark
                ? 'Dark mode enabled'
                : 'Dark mode disabled'
        );


        // Re-render report chart
        if (
            app.currentView === 'report' &&
            typeof reportController !==
                'undefined'
        ) {

            const percentageElement =
                document.getElementById(
                    'overall-percentage'
                );


            const pct =
                percentageElement
                    ? percentageElement
                        .innerText
                        .replace('%', '')
                    : 0;


            reportController.renderChart(
                parseInt(pct) || 0
            );

        }

    },


    // ====================================================
    // STUDY REMINDERS
    // ====================================================

    toggleReminders: (enabled) => {

        localStorage.setItem(
            'nexora_reminders',
            enabled
                ? 'true'
                : 'false'
        );


        app.showToast(
            enabled
                ? 'Study reminders enabled'
                : 'Study reminders disabled'
        );

    },


    // ====================================================
    // DAILY STUDY GOAL
    // ====================================================

    saveDailyGoal: (goal) => {

        localStorage.setItem(
            'nexora_daily_goal',
            goal
        );


        app.showToast(
            `Daily goal set to ${goal} tasks`
        );

    }

};


window.profileController =
    profileController;