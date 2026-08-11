// ============================================================
// NEXORA API
// Google Apps Script Backend
// ============================================================

const api = {    // ========================================================
    // DAILY TASKS
    // ========================================================

    // ========================================================
    // GET TODAY'S DAILY TASKS - SUPABASE
    // ========================================================

    getDailyTasks: async function () {

        // Get today's date in local time
        const now = new Date();

        const year =
            now.getFullYear();

        const month =
            String(
                now.getMonth() + 1
            ).padStart(2, "0");

        const day =
            String(
                now.getDate()
            ).padStart(2, "0");

        const today =
            `${year}-${month}-${day}`;


        console.log(
            "Loading Supabase tasks for:",
            today
        );


        // Get today's tasks
        const {
            data: tasks,
            error
        } =
            await supabaseClient
                .from("daily_tasks")
                .select(`
                id,
                plan_id,
                topic_id,
                task_date,
                target_value,
                target_type,
                completed_value,
                status
            `)
                .eq(
                    "task_date",
                    today
                )
                .order(
                    "id",
                    {
                        ascending: true
                    }
                );


        if (error) {

            console.error(
                "Supabase daily tasks error:",
                error
            );

            throw new Error(
                error.message
            );

        }


        // ----------------------------------------------------
        // Get subject information
        // ----------------------------------------------------

        const planIds =
            [
                ...new Set(
                    (tasks || [])
                        .map(
                            task =>
                                task.plan_id
                        )
                )
            ];


        const topicIds =
            [
                ...new Set(
                    (tasks || [])
                        .map(
                            task =>
                                task.topic_id
                        )
                )
            ];


        let plans = [];
        let topics = [];


        // Get plans
        if (planIds.length > 0) {

            const {
                data,
                error
            } =
                await supabaseClient
                    .from("monthly_plans")
                    .select(
                        "id, subject"
                    )
                    .in(
                        "id",
                        planIds
                    );


            if (error) {

                throw new Error(
                    error.message
                );

            }


            plans =
                data || [];

        }


        // Get topics
        if (topicIds.length > 0) {

            const {
                data,
                error
            } =
                await supabaseClient
                    .from("topics")
                    .select(
                        "id, name"
                    )
                    .in(
                        "id",
                        topicIds
                    );


            if (error) {

                throw new Error(
                    error.message
                );

            }


            topics =
                data || [];

        }


        // ----------------------------------------------------
        // Create lookup maps
        // ----------------------------------------------------

        const planMap =
            {};


        plans.forEach(
            plan => {

                planMap[
                    plan.id
                ] =
                    plan.subject;

            }
        );


        const topicMap =
            {};


        topics.forEach(
            topic => {

                topicMap[
                    topic.id
                ] =
                    topic.name;

            }
        );


        // ----------------------------------------------------
        // Convert Supabase data into the format Home expects
        // ----------------------------------------------------

        return (
            tasks || []
        ).map(task => ({

            task_id:
                task.id,

            date:
                task.task_date,

            plan_id:
                task.plan_id,

            subject:
                planMap[
                task.plan_id
                ] || "Unknown",

            topic:
                topicMap[
                task.topic_id
                ] || "Unknown",

            target_value:
                Number(
                    task.target_value
                ),

            target_type:
                task.target_type,

            completed_value:
                Number(
                    task.completed_value
                ) || 0,

            status:
                task.status

        }));

    },


    // ========================================================
    // PROGRESS
    // ========================================================

    // ========================================================
    // TODAY'S PROGRESS - SUPABASE
    // ========================================================

    getProgress: async function () {

        console.log("Calculating today's progress...");


        // Get the exact same tasks that Home displays
        const tasks =
            await api.getDailyTasks();


        console.log(
            "Tasks used for progress:",
            tasks
        );


        let target = 0;
        let completed = 0;


        // ----------------------------------------------------
        // Calculate from today's tasks
        // ----------------------------------------------------

        tasks.forEach(task => {

            target +=
                Number(
                    task.target_value
                ) || 0;


            completed +=
                Number(
                    task.completed_value
                ) || 0;

        });


        // ----------------------------------------------------
        // Calculate percentage
        // ----------------------------------------------------

        let percentage = 0;


        if (target > 0) {

            percentage =
                Math.round(
                    (
                        completed /
                        target
                    ) * 100
                );

        }


        // Never allow more than 100%
        percentage =
            Math.min(
                percentage,
                100
            );


        console.log(
            "Target:",
            target
        );

        console.log(
            "Completed:",
            completed
        );

        console.log(
            "Percentage:",
            percentage
        );


        return {

            percentage:
                percentage,

            target:
                target,

            completed:
                completed

        };

    },


    // ========================================================
    // SUBJECT PROGRESS
    // ========================================================

    // ========================================================
    // MONTHLY SUBJECT PROGRESS - SUPABASE
    // ========================================================

    getSubjectProgress: async function () {

        console.log(
            "Loading monthly subject progress from Supabase..."
        );


        // ----------------------------------------------------
        // Current month and year
        // ----------------------------------------------------

        const now =
            new Date();

        const currentMonth =
            now.toLocaleString(
                "default",
                {
                    month: "long"
                }
            );

        const currentYear =
            now.getFullYear();


        console.log(
            "Report month:",
            currentMonth,
            currentYear
        );


        // ----------------------------------------------------
        // Get monthly plans
        // ----------------------------------------------------

        const {
            data: plans,
            error: planError
        } =
            await supabaseClient
                .from("monthly_plans")
                .select(
                    "id, subject, plan_type, month, year"
                )
                .eq(
                    "month",
                    currentMonth
                )
                .eq(
                    "year",
                    currentYear
                );


        if (planError) {

            console.error(
                "Monthly plans error:",
                planError
            );

            throw new Error(
                planError.message
            );

        }


        if (!plans || plans.length === 0) {

            console.log(
                "No plans found for this month."
            );

            return [];

        }


        // ----------------------------------------------------
        // Get topics
        // ----------------------------------------------------

        const planIds =
            plans.map(
                plan => plan.id
            );


        const {
            data: topics,
            error: topicError
        } =
            await supabaseClient
                .from("topics")
                .select(
                    "id, plan_id, name, target_value, target_type"
                )
                .in(
                    "plan_id",
                    planIds
                )
                .order(
                    "topic_order",
                    {
                        ascending: true
                    }
                );


        if (topicError) {

            console.error(
                "Topics error:",
                topicError
            );

            throw new Error(
                topicError.message
            );

        }


        // ----------------------------------------------------
        // Get daily tasks
        // ----------------------------------------------------

        const {
            data: tasks,
            error: taskError
        } =
            await supabaseClient
                .from("daily_tasks")
                .select(
                    "id, plan_id, topic_id, target_value, completed_value, status"
                )
                .in(
                    "plan_id",
                    planIds
                );


        if (taskError) {

            console.error(
                "Daily tasks error:",
                taskError
            );

            throw new Error(
                taskError.message
            );

        }


        // ----------------------------------------------------
        // Build subject reports
        // ----------------------------------------------------

        const subjects =
            plans.map(
                plan => {

                    const planTopics =
                        (topics || [])
                            .filter(
                                topic =>
                                    topic.plan_id ===
                                    plan.id
                            );


                    const planTasks =
                        (tasks || [])
                            .filter(
                                task =>
                                    task.plan_id ===
                                    plan.id
                            );


                    let totalQuestions = 0;
                    let completedQuestions = 0;

                    let totalHours = 0;
                    let completedHours = 0;

                    let completedTopics = 0;


                    // ------------------------------------------------
                    // Topic-wise progress
                    // ------------------------------------------------

                    const topicReports =
                        planTopics.map(
                            topic => {

                                const topicTasks =
                                    planTasks.filter(
                                        task =>
                                            task.topic_id ===
                                            topic.id
                                    );


                                const target =
                                    Number(
                                        topic.target_value
                                    ) || 0;


                                const completed =
                                    topicTasks.reduce(
                                        (
                                            total,
                                            task
                                        ) =>
                                            total +
                                            (
                                                Number(
                                                    task.completed_value
                                                ) || 0
                                            ),
                                        0
                                    );


                                let status =
                                    "PENDING";


                                if (
                                    completed >=
                                    target
                                ) {

                                    status =
                                        "COMPLETED";

                                }
                                else if (
                                    completed > 0
                                ) {

                                    status =
                                        "PARTIAL";

                                }


                                if (
                                    status ===
                                    "COMPLETED"
                                ) {

                                    completedTopics++;

                                }



                                if (
                                    String(topic.target_type).toUpperCase() ===
                                    "QUESTIONS"
                                ) {

                                    totalQuestions += target;

                                    completedQuestions += completed;

                                }
                                else if (
                                    String(topic.target_type).toUpperCase() ===
                                    "HOURS"
                                ) {

                                    totalHours += target;

                                    completedHours += completed;

                                }


                                return {

                                    name:
                                        topic.name,

                                    target:
                                        target,

                                    completed:
                                        completed,

                                    status:
                                        status

                                };

                            }
                        );


                    // ------------------------------------------------
                    // Subject percentage
                    // ------------------------------------------------

                    let percentage = 0;

                    if (
                        String(plan.plan_type).toUpperCase() ===
                        "QUESTIONS"
                    ) {

                        if (totalQuestions > 0) {

                            percentage =
                                Math.round(
                                    (
                                        completedQuestions /
                                        totalQuestions
                                    ) * 100
                                );

                        }

                    }
                    else if (
                        String(plan.plan_type).toUpperCase() ===
                        "HOURS"
                    ) {

                        if (totalHours > 0) {

                            percentage =
                                Math.round(
                                    (
                                        completedHours /
                                        totalHours
                                    ) * 100
                                );

                        }

                    }


                    percentage =
                        Math.min(
                            percentage,
                            100
                        );


                    percentage =
                        Math.min(
                            percentage,
                            100
                        );


                    return {

                        subject:
                            plan.subject,

                        type:
                            plan.plan_type,

                        percentage:
                            percentage,

                        topicsCompleted:
                            completedTopics,

                        totalTopics:
                            planTopics.length,


                        valueCompleted:
                            String(plan.plan_type).toUpperCase() ===
                                "QUESTIONS"
                                ? completedQuestions
                                : completedHours,

                        valueTotal:
                            String(plan.plan_type).toUpperCase() ===
                                "QUESTIONS"
                                ? totalQuestions
                                : totalHours,

                        questionsCompleted:
                            completedQuestions,

                        questionsTotal:
                            totalQuestions,

                        hoursCompleted:
                            completedHours,

                        hoursTotal:
                            totalHours,

                        topics:
                            topicReports

                    };

                }
            );


        console.log(
            "Monthly subject report:",
            subjects
        );


        return subjects;

    },


    // ========================================================
    // HISTORY
    // ========================================================

    // ========================================================
    // GET STUDY HISTORY - SUPABASE
    // ========================================================

    getHistory: async function () {

        console.log(
            "Loading study history from Supabase..."
        );

        const {
            data: rows,
            error
        } = await supabaseClient
            .from("study_history")
            .select(`
    id,
    task_id,
    task_date,
    subject,
    topic,
    target_value,
    target_type,
    completed_value,
    status,
    created_at
`)
            .order(
                "task_date",
                {
                    ascending: false
                }
            )
            .order(
                "created_at",
                {
                    ascending: false
                }
            );


        if (error) {

            console.error(
                "Supabase history error:",
                error
            );

            throw new Error(
                error.message
            );

        }


        console.log(
            "Raw history:",
            rows
        );


        if (!rows || rows.length === 0) {

            return [];

        }


        // ====================================================
        // GROUP HISTORY BY DATE
        // ====================================================

        const grouped = {};


        rows.forEach(row => {

            const date =
                row.task_date;


            if (!grouped[date]) {

                grouped[date] = [];

            }


            const target =
                Number(
                    row.target_value
                ) || 0;


            const completed =
                Number(
                    row.completed_value
                ) || 0;


            let unit = "Questions";

            if (
                String(row.target_type).toUpperCase() === "HOURS"
            ) {
                unit = "Hours";
            }


            // If target_type is not stored in history,
            // determine it from the plan later if needed.
            // For now questions is the default.


            grouped[date].push({

                subject:
                    row.subject,

                topic:
                    row.topic,

                completed:
                    completed,

                target:
                    target,

                unit:
                    unit,

                status:
                    row.status

            });

        });


        // ====================================================
        // CONVERT GROUPS TO TIMELINE FORMAT
        // ====================================================

        const history = [];


        Object.keys(grouped)
            .sort(
                (a, b) =>
                    new Date(b) -
                    new Date(a)
            )
            .forEach(
                (date, index) => {

                    const items =
                        grouped[date];


                    // ----------------------------------------
                    // Calculate day progress
                    // ----------------------------------------

                    let totalTarget = 0;

                    let totalCompleted = 0;


                    items.forEach(item => {

                        totalTarget +=
                            item.target;

                        totalCompleted +=
                            item.completed;

                    });


                    let dayProgress = 0;


                    if (
                        totalTarget > 0
                    ) {

                        dayProgress =
                            Math.round(
                                (
                                    totalCompleted /
                                    totalTarget
                                ) * 100
                            );

                    }


                    dayProgress =
                        Math.min(
                            dayProgress,
                            100
                        );


                    // ----------------------------------------
                    // Add day
                    // ----------------------------------------

                    history.push({

                        dayNum:
                            index + 1,

                        date:
                            new Date(
                                date + "T00:00:00"
                            ).toLocaleDateString(
                                "en-US",
                                {
                                    month: "long",
                                    day: "numeric",
                                    year: "numeric"
                                }
                            ),

                        dayProgress:
                            dayProgress,

                        items:
                            items

                    });

                }
            );


        console.log(
            "Formatted history:",
            history
        );


        return history;

    },


    // ========================================================
    // CREATE PLAN
    // ========================================================

    // ========================================================
    // CREATE COMPLETE MONTHLY PLAN
    // ========================================================

    // ========================================================
    // CREATE MONTHLY PLAN - SUPABASE
    // ========================================================
    createPlan: async function (planData) {

        console.log(
            "Creating Nexora plan:",
            planData
        );


        // ====================================================
        // STEP 1: VALIDATE DATES
        // ====================================================

        if (
            !planData.from_date ||
            !planData.to_date
        ) {

            throw new Error(
                "From date and To date are required."
            );

        }


        const fromDate =
            new Date(
                planData.from_date + "T00:00:00Z"
            );

        const toDate =
            new Date(
                planData.to_date + "T00:00:00Z"
            );


        if (
            isNaN(fromDate.getTime()) ||
            isNaN(toDate.getTime())
        ) {

            throw new Error(
                "Invalid study dates."
            );

        }


        if (
            toDate < fromDate
        ) {

            throw new Error(
                "To date must be after From date."
            );

        }


        // ====================================================
        // STEP 2: CALCULATE STUDY DAYS
        // ====================================================

        const millisecondsPerDay =
            1000 * 60 * 60 * 24;


        const daysInPeriod =
            Math.floor(
                (
                    toDate.getTime() -
                    fromDate.getTime()
                ) /
                millisecondsPerDay
            ) + 1;


        console.log(
            "Study period:",
            planData.from_date,
            "→",
            planData.to_date
        );


        console.log(
            "Study days:",
            daysInPeriod
        );


        // ====================================================
        // STEP 3: CREATE MONTHLY PLAN
        // ====================================================

        const {
            data: plan,
            error: planError
        } =
            await supabaseClient
                .from("monthly_plans")
                .insert({

                    subject:
                        planData.subject,

                    plan_type:
                        planData.type,

                    // Keep old fields for compatibility
                    month:
                        planData.month,

                    year:
                        planData.year,

                    // New custom study period
                    from_date:
                        planData.from_date,

                    to_date:
                        planData.to_date

                })
                .select()
                .single();


        if (planError) {

            console.error(
                "Plan creation error:",
                planError
            );

            throw new Error(
                planError.message
            );

        }


        console.log(
            "Monthly plan created:",
            plan
        );


        // ====================================================
        // STEP 4: CREATE TOPICS
        // ====================================================

        const topicRows =
            planData.topics.map(
                (topic, index) => ({

                    plan_id:
                        plan.id,

                    name:
                        topic.name,

                    target_value:
                        Number(
                            topic.target
                        ),

                    target_type:
                        planData.type,

                    topic_order:
                        index + 1

                })
            );


        const {
            data: topics,
            error: topicError
        } =
            await supabaseClient
                .from("topics")
                .insert(
                    topicRows
                )
                .select();


        if (topicError) {

            console.error(
                "Topic creation error:",
                topicError
            );

            throw new Error(
                topicError.message
            );

        }


        console.log(
            "Topics created:",
            topics
        );


        // ====================================================
        // STEP 5: DIVIDE STUDY PERIOD BETWEEN TOPICS
        // ====================================================

        const topicCount =
            topics.length;


        const baseDays =
            Math.floor(
                daysInPeriod /
                topicCount
            );


        const extraDays =
            daysInPeriod %
            topicCount;


        let currentDayIndex =
            0;


        const dailyTaskRows = [];


        // ====================================================
        // STEP 6: GENERATE DAILY TASKS
        // ====================================================

        topics.forEach(
            (topic, index) => {

                /*
                 * Topics are handled sequentially.
                 *
                 * Example:
                 *
                 * Topic 1 → first group of days
                 * Topic 2 → next group of days
                 * Topic 3 → next group of days
                 * Topic 4 → remaining days
                 */

                const daysForTopic =
                    baseDays +
                    (
                        index < extraDays
                            ? 1
                            : 0
                    );


                const totalTarget =
                    Number(
                        topic.target_value
                    );


                console.log(
                    topic.name +
                    " → " +
                    daysForTopic +
                    " days → " +
                    totalTarget +
                    " " +
                    topic.target_type
                );


                let remaining =
                    totalTarget;


                // ------------------------------------------------
                // Generate tasks for this topic's assigned days
                // ------------------------------------------------

                for (
                    let day = 0;
                    day < daysForTopic;
                    day++
                ) {

                    const daysLeft =
                        daysForTopic - day;


                    let dailyTarget;


                    // ==========================================
                    // QUESTIONS
                    // ==========================================

                    if (
                        topic.target_type ===
                        "QUESTIONS"
                    ) {

                        const remainingQuestions =
                            Math.round(
                                remaining
                            );


                        dailyTarget =
                            Math.ceil(
                                remainingQuestions /
                                daysLeft
                            );

                    }


                    // ==========================================
                    // STUDY HOURS
                    // ==========================================

                    else {

                        dailyTarget =
                            Math.round(
                                (
                                    remaining /
                                    daysLeft
                                ) * 100
                            ) / 100;

                    }


                    // ==========================================
                    // CALCULATE ACTUAL DATE
                    // ==========================================

                    const taskDate =
                        new Date(
                            fromDate.getTime()
                            +
                            (
                                currentDayIndex *
                                millisecondsPerDay
                            )
                        );


                    const taskDateString =
                        taskDate
                            .toISOString()
                            .split("T")[0];


                    // ==========================================
                    // CREATE DAILY TASK
                    // ==========================================

                    dailyTaskRows.push({

                        plan_id:
                            plan.id,

                        topic_id:
                            topic.id,

                        task_date:
                            taskDateString,

                        target_value:
                            dailyTarget,

                        target_type:
                            topic.target_type,

                        completed_value:
                            0,

                        status:
                            "PENDING"

                    });


                    // ==========================================
                    // UPDATE REMAINING TARGET
                    // ==========================================

                    remaining =
                        Math.round(
                            (
                                remaining -
                                dailyTarget
                            ) * 100
                        ) / 100;


                    currentDayIndex++;

                }

            }
        );


        // ====================================================
        // STEP 7: INSERT DAILY TASKS
        // ====================================================

        if (
            dailyTaskRows.length > 0
        ) {

            const {
                error: taskError
            } =
                await supabaseClient
                    .from("daily_tasks")
                    .insert(
                        dailyTaskRows
                    );


            if (taskError) {

                console.error(
                    "Daily task creation error:",
                    taskError
                );

                throw new Error(
                    taskError.message
                );

            }

        }


        console.log(
            "Daily tasks created:",
            dailyTaskRows.length
        );


        // ====================================================
        // STEP 8: RETURN SUCCESS
        // ====================================================

        return {

            success:
                true,

            message:
                "Study plan created successfully",

            plan_id:
                plan.id,

            topics_created:
                topics.length,

            daily_tasks_created:
                dailyTaskRows.length,

            from_date:
                planData.from_date,

            to_date:
                planData.to_date,

            study_days:
                daysInPeriod

        };

    },
    // ========================================================
    // UPDATE DAILY TASK - SUPABASE
    // ========================================================

    // ========================================================
    // UPDATE TASK - SUPABASE
    // ========================================================

    // ========================================================
    // UPDATE TASK + SAVE HISTORY - SUPABASE
    // ========================================================

    updateTask: async function (
        taskId,
        completedValue
    ) {

        console.log("Updating task:", taskId);
        console.log("Completed value:", completedValue);

        const completed = Number(completedValue);

        if (!Number.isFinite(completed) || completed < 0) {
            throw new Error("Invalid completed value");
        }


        // ====================================================
        // 1. GET TASK INFORMATION
        // ====================================================

        const {
            data: task,
            error: taskError
        } = await supabaseClient
            .from("daily_tasks")
            .select(`
    id,
    plan_id,
    topic_id,
    task_date,
    target_value,
    target_type
`)
            .eq("id", taskId)
            .single();


        if (taskError) {

            console.error(
                "Task lookup error:",
                taskError
            );

            throw new Error(
                taskError.message
            );

        }


        if (!task) {

            throw new Error(
                "Task not found"
            );

        }


        // ====================================================
        // 2. CALCULATE STATUS
        // ====================================================

        // ====================================================
        // 2. LIMIT COMPLETED VALUE TO TARGET
        // ====================================================

        const target =
            Number(task.target_value) || 0;


        // Never allow completed value above target
        let safeCompleted =
            Math.min(
                completed,
                target
            );


        // Never allow negative value
        safeCompleted =
            Math.max(
                safeCompleted,
                0
            );


        // Round to 2 decimal places for study hours
        safeCompleted =
            Math.round(
                safeCompleted * 100
            ) / 100;


        console.log(
            "Target:",
            target
        );

        console.log(
            "Requested completed:",
            completed
        );

        console.log(
            "Safe completed:",
            safeCompleted
        );


        // ====================================================
        // 3. CALCULATE STATUS
        // ====================================================

        let status = "PENDING";


        if (safeCompleted >= target && target > 0) {

            status = "COMPLETED";

        }
        else if (safeCompleted > 0) {

            status = "PARTIAL";

        }


        // ====================================================
        // 3. UPDATE DAILY TASK
        // ====================================================

        const {
            data: updatedTask,
            error: updateError
        } = await supabaseClient
            .from("daily_tasks")
            .update({

                completed_value:
                    safeCompleted,

                status:
                    status

            })
            .eq(
                "id",
                taskId
            )
            .select()
            .single();


        if (updateError) {

            console.error(
                "Daily task update error:",
                updateError
            );

            throw new Error(
                updateError.message
            );

        }


        // ====================================================
        // 4. GET SUBJECT
        // ====================================================

        const {
            data: plan,
            error: planError
        } = await supabaseClient
            .from("monthly_plans")
            .select("subject")
            .eq(
                "id",
                task.plan_id
            )
            .single();


        if (planError) {

            console.error(
                "Plan lookup error:",
                planError
            );

            throw new Error(
                planError.message
            );

        }


        // ====================================================
        // 5. GET TOPIC
        // ====================================================

        const {
            data: topic,
            error: topicError
        } = await supabaseClient
            .from("topics")
            .select(
                "name"
            )
            .eq(
                "id",
                task.topic_id
            )
            .single();


        if (topicError) {

            console.error(
                "Topic lookup error:",
                topicError
            );

            throw new Error(
                topicError.message
            );

        }


        // ====================================================
        // 6. SAVE HISTORY
        // ====================================================

        // ====================================================
        // SAVE LATEST PROGRESS TO HISTORY
        // ====================================================

        // Check whether this task already exists in history

        const {
            data: existingHistory,
            error: historyCheckError
        } = await supabaseClient
            .from("study_history")
            .select("id")
            .eq("task_id", taskId)
            .maybeSingle();


        if (historyCheckError) {

            console.error(
                "History check error:",
                historyCheckError
            );

            throw new Error(
                historyCheckError.message
            );

        }


        // ====================================================
        // IF HISTORY EXISTS → UPDATE IT
        // ====================================================

        if (existingHistory) {

            console.log(
                "Updating existing history record:",
                existingHistory.id
            );


            const {
                error: historyUpdateError
            } = await supabaseClient
                .from("study_history")
                .update({

                    task_date:
                        task.task_date,

                    subject:
                        plan.subject,

                    topic:
                        topic.name,

                    target_value:
                        target,

                    target_type:
                        task.target_type,

                    completed_value:
                        safeCompleted,

                    status:
                        status

                })
                .eq(
                    "id",
                    existingHistory.id
                );


            if (historyUpdateError) {

                console.error(
                    "History update error:",
                    historyUpdateError
                );

                throw new Error(
                    historyUpdateError.message
                );

            }


            console.log(
                "History record updated."
            );

        }


        // ====================================================
        // IF HISTORY DOES NOT EXIST → INSERT IT
        // ====================================================

        else {

            console.log(
                "Creating new history record."
            );


            const {
                error: historyInsertError
            } = await supabaseClient
                .from("study_history")
                .insert({

                    task_id:
                        taskId,

                    task_date:
                        task.task_date,

                    subject:
                        plan.subject,

                    topic:
                        topic.name,

                    target_value:
                        target,

                    target_type:
                        task.target_type,


                    completed_value:
                        safeCompleted,

                    status:
                        status

                });


            if (historyInsertError) {

                console.error(
                    "History insert error:",
                    historyInsertError
                );

                throw new Error(
                    historyInsertError.message
                );

            }


            console.log(
                "New history record created."
            );

        }
        // ====================================================
        // 7. RETURN SUCCESS
        // ====================================================

        console.log(
            "Task and history updated successfully"
        );


        return {

            success:
                true,

            task:
                updatedTask,

            status:
                status

        };

    },
};