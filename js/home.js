const homeController = {

    quotes: [
        "Small progress every day leads to big results.",
        "Consistency beats intensity.",
        "Your future self will thank you.",
        "The secret of getting ahead is getting started.",
        "Don't stop when you're tired. Stop when you're done."
    ],

    currentTaskId: null,
    currentTaskUnit: null,


    // ========================================================
    // GREETING
    // ========================================================

    getGreeting: () => {

        const hour =
            new Date().getHours();

        if (hour < 12)
            return "Good Morning";

        if (hour < 18)
            return "Good Afternoon";

        return "Good Evening";

    },


    // ========================================================
    // RANDOM QUOTE
    // ========================================================

    getRandomQuote: () => {

        const index =
            Math.floor(
                Math.random() *
                homeController.quotes.length
            );

        return homeController.quotes[index];

    },


    // ========================================================
    // RENDER HOME
    // ========================================================

    render: async () => {

        const container =
            document.getElementById(
                "view-home"
            );


        container.innerHTML = `

            <div class="home-header" style="margin-bottom: 24px; padding-top: 4px;">

                <h1 style="margin: 0; display: flex; align-items: center; gap: 8px; font-size: 28px; font-weight: 800; letter-spacing: 1.5px;">
                    <span style="background: linear-gradient(135deg, var(--primary), var(--secondary)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">NEXORA</span>
                    <span style="width: 8px; height: 8px; background-color: var(--accent); border-radius: 50%; box-shadow: 0 0 8px var(--accent); display: inline-block; margin-top: 2px;"></span>
                </h1>

                <p class="text-muted" style="margin: 6px 0 0 0; font-size: 14px; font-weight: 500; font-style: italic; line-height: 1.4;">
                    Your future self is built by what you choose to do today.
                </p>

            </div>


            <div class="progress-card card">

                <h2>
                    Today's Progress
                </h2>

                <div class="progress-info">

                    <span
                        class="progress-percentage"
                        id="today-percentage"
                    >
                        0%
                    </span>

                    <span
                        class="text-muted"
                        id="today-tasks-count"
                    >
                        0 of 0 tasks completed
                    </span>

                </div>


                <div class="progress-container">

                    <div
                        class="progress-bar"
                        id="today-progress-bar"
                        style="width: 0%"
                    ></div>

                </div>

            </div>


            <div class="tasks-section">

                <h2>
                    Today's Tasks
                </h2>

                <div id="tasks-list">

                    <div class="empty-state">
                        Loading today's tasks...
                    </div>

                </div>

            </div>

        `;


        try {

            const tasksData = await api.getDailyTasks();

            const progressData = {
                target: tasksData.reduce(
                    (sum, task) =>
                        sum + (Number(task.target_value) || 0),
                    0
                ),

                completed: tasksData.reduce(
                    (sum, task) =>
                        sum + (Number(task.completed_value) || 0),
                    0
                )
            };

            progressData.percentage =
                progressData.target > 0
                    ? Math.min(
                        Math.round(
                            (progressData.completed /
                                progressData.target) * 100
                        ),
                        100
                    )
                    : 0;


            homeController.updateProgressUI(
                progressData,
                tasksData
            );


            homeController.renderTasks(
                tasksData
            );


        } catch (error) {

            console.error(error);


            document.getElementById(
                "tasks-list"
            ).innerHTML = `

                <div class="empty-state">

                    <i
                        class="ph ph-warning-circle"
                        style="
                            font-size:48px;
                            color:var(--text-muted);
                            margin-bottom:16px;
                        "
                    ></i>

                    <h3>
                        Couldn't load today's tasks
                    </h3>

                    <p class="text-muted">
                        Please check your connection
                        and try again.
                    </p>

                    <button
                        class="btn btn-primary"
                        onclick="homeController.render()"
                        style="margin-top:16px;"
                    >
                        Retry
                    </button>

                </div>

            `;

        }

    },


    // ========================================================
    // UPDATE PROGRESS
    // ========================================================

    updateProgressUI: (
        progress,
        tasks
    ) => {

        if (!progress)
            return;


        const percentage =
            progress.percentage || 0;


        // Count completed tasks
        const completedTasks =
            (tasks || [])
                .filter(
                    task =>
                        String(task.status)
                            .toUpperCase()
                        === "COMPLETED"
                )
                .length;


        const totalTasks =
            (tasks || []).length;


        const percentageElement =
            document.getElementById(
                "today-percentage"
            );


        const countElement =
            document.getElementById(
                "today-tasks-count"
            );


        const progressBar =
            document.getElementById(
                "today-progress-bar"
            );


        if (percentageElement) {

            percentageElement.innerText =
                `${percentage}%`;

        }


        if (countElement) {

            countElement.innerText =
                `${completedTasks} of ${totalTasks} tasks completed`;

        }


        if (progressBar) {

            progressBar.style.width =
                `${Math.min(
                    percentage,
                    100
                )}%`;

        }

    },


    // ========================================================
    // RENDER TASKS
    // ========================================================

    renderTasks: (tasks) => {

        const list =
            document.getElementById(
                "tasks-list"
            );


        if (!tasks ||
            tasks.length === 0) {

            list.innerHTML = `

                <div
                    class="empty-state card"
                    style="
                        text-align:center;
                        padding:40px 20px;
                    "
                >

                    <i
                        class="ph ph-party-popper"
                        style="
                            font-size:48px;
                            color:var(--accent);
                            margin-bottom:16px;
                        "
                    ></i>

                    <h3>
                        All done for today! 🎉
                    </h3>

                    <p class="text-muted">
                        You've completed today's targets.
                    </p>

                </div>

            `;

            return;

        }


        let html = "";


        tasks.forEach(task => {

            // -----------------------------
            // REAL BACKEND FIELD NAMES
            // -----------------------------

            const taskId =
                task.task_id;

            const subject =
                task.subject;

            const topic =
                task.topic;

            const target =
                Number(
                    task.target_value
                ) || 0;

            const unit =
                String(
                    task.target_type
                )
                    .toUpperCase();

            const completed =
                Number(
                    task.completed_value
                ) || 0;

            const status =
                String(
                    task.status
                )
                    .toUpperCase();


            const statusClass =
                `status-${status.toLowerCase()}`;


            const unitLabel =
                unit === "QUESTIONS"
                    ? "Questions"
                    : "Hours";


            const targetText =
                unit === "QUESTIONS"

                    ? `${target} Questions`

                    : `${target} Hours`;


            html += `

                <div
                    class="task-card card"
                >

                    <div
                        style="
                            display:flex;
                            justify-content:space-between;
                            align-items:flex-start;
                            margin-bottom:12px;
                        "
                    >

                        <div>

                            <span
                                class="text-muted"
                                style="
                                    font-size:12px;
                                    font-weight:600;
                                    text-transform:uppercase;
                                "
                            >
                                ${subject}
                            </span>

                            <h3
                                style="
                                    margin:4px 0 0 0;
                                "
                            >
                                ${topic}
                            </h3>

                        </div>


                        <span
                            class="${statusClass}"
                            style="
                                font-size:12px;
                                font-weight:700;
                                background:var(--bg-main);
                                padding:4px 8px;
                                border-radius:4px;
                            "
                        >
                            ${status}
                        </span>

                    </div>


                    <div
                        style="
                            display:flex;
                            justify-content:space-between;
                            align-items:center;
                            margin-bottom:16px;
                        "
                    >

                        <span class="text-muted">

                            Target:

                            <strong
                                style="
                                    color:var(--text-main)
                                "
                            >
                                ${targetText}
                            </strong>

                        </span>


                        <span class="text-muted">

                            Done:

                            <strong
                                style="
                                    color:var(--text-main)
                                "
                            >
                                ${completed}
                                ${unitLabel}
                            </strong>

                        </span>

                    </div>


                    <button
                        class="btn btn-secondary btn-block"
                        onclick="
                            homeController.openTaskModal(
                                '${taskId}',
                                '${topic.replace(/'/g, "\\'")}',
                                ${target},
                                ${completed},
                                '${unit}'
                            )
                        "
                    >
                        Update Progress
                    </button>

                </div>

            `;

        });


        list.innerHTML =
            html;

    },


    // ========================================================
    // MODAL
    // ========================================================

    setupModal: () => {

        const overlay =
            document.getElementById(
                "modal-overlay"
            );

        const modal =
            document.getElementById(
                "task-modal"
            );

        const btnMinus =
            document.getElementById(
                "counter-minus"
            );

        const btnPlus =
            document.getElementById(
                "counter-plus"
            );

        const inputVal =
            document.getElementById(
                "counter-value"
            );

        const btnSave =
            document.getElementById(
                "btn-save-progress"
            );


        const closeModal = () => {

            overlay.classList.remove(
                "active"
            );

            modal.classList.remove(
                "active"
            );

        };


        overlay.onclick =
            closeModal;


        const newBtnMinus =
            btnMinus.cloneNode(true);


        const newBtnPlus =
            btnPlus.cloneNode(true);


        const newBtnSave =
            btnSave.cloneNode(true);


        btnMinus.parentNode.replaceChild(
            newBtnMinus,
            btnMinus
        );


        btnPlus.parentNode.replaceChild(
            newBtnPlus,
            btnPlus
        );


        btnSave.parentNode.replaceChild(
            newBtnSave,
            btnSave
        );


        newBtnMinus.addEventListener(
            "click",
            () => {

                const step =
                    homeController.currentTaskUnit === "HOURS"
                        ? 0.5
                        : 1;


                let val =
                    parseFloat(
                        inputVal.value
                    ) || 0;


                if (val > 0) {

                    inputVal.value =
                        Math.max(
                            0,
                            val - step
                        );

                }

            }
        );


        newBtnPlus.addEventListener(
            "click",
            () => {

                const val =
                    parseFloat(
                        inputVal.value
                    ) || 0;

                const target =
                    parseFloat(
                        inputVal.max
                    ) || 0;

                const step =
                    homeController.currentTaskUnit ===
                        "HOURS"
                        ? 0.5
                        : 1;

                const newValue =
                    Math.min(
                        val + step,
                        target
                    );

                inputVal.value =
                    homeController.currentTaskUnit ===
                        "HOURS"
                        ? newValue.toFixed(2)
                        : newValue;

            }
        );
        newBtnSave.addEventListener(
            "click",
            async () => {

                const val =
                    parseFloat(inputVal.value);

                // Validate value
                if (
                    isNaN(val) ||
                    val < 0
                ) {
                    app.showToast(
                        "Enter a valid value",
                        "error"
                    );
                    return;
                }

                // Prevent double click
                if (newBtnSave.disabled) {
                    return;
                }

                // Disable button
                newBtnSave.disabled = true;
                newBtnSave.innerText = "Saving...";

                try {

                    console.log(
                        "Saving:",
                        homeController.currentTaskId,
                        val
                    );

                    // Update Supabase
                    const result =
                        await api.updateTask(
                            homeController.currentTaskId,
                            val
                        );

                    console.log(
                        "Update result:",
                        result
                    );

                    if (!result.success) {
                        throw new Error(
                            "Update failed"
                        );
                    }

                    // Success
                    app.showToast(
                        "Progress updated!"
                    );

                    // Close modal
                    closeModal();

                    // Reload Home with fresh Supabase data
                    await homeController.render();

                }

                catch (error) {

                    console.error(
                        "Progress update error:",
                        error
                    );

                    app.showToast(
                        error.message ||
                        "Failed to update progress",
                        "error"
                    );

                }

                finally {

                    // ALWAYS restore button
                    newBtnSave.disabled = false;
                    newBtnSave.innerText = "Save";

                }

            }
        );

    },


    // ========================================================
    // OPEN TASK MODAL
    // ========================================================

    openTaskModal: (
        id,
        topic,
        target,
        completed,
        unit
    ) => {

        homeController.currentTaskId =
            id;


        homeController.currentTaskUnit =
            unit;


        document.getElementById(
            "modal-task-title"
        ).innerText =
            topic;


        document.getElementById(
            "modal-task-target"
        ).innerText =

            `Target: ${target} ${unit === "QUESTIONS"
                ? "Questions"
                : "Hours"
            }`;


        const input =
            document.getElementById(
                "counter-value"
            );


        input.step =
            unit === "HOURS"
                ? "0.5"
                : "1";

        input.max =
            target;


        input.value =
            completed || 0;


        document.getElementById(
            "modal-overlay"
        ).classList.add(
            "active"
        );


        document.getElementById(
            "task-modal"
        ).classList.add(
            "active"
        );

    }

};


// Make controller available globally
window.homeController =
    homeController;


// Initialize modal ONCE
document.addEventListener(
    "DOMContentLoaded",
    () => {

        homeController.setupModal();

    }
);