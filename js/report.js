const reportController = {
    chartInstance: null,

    render: async () => {
        const container = document.getElementById('view-report');

        const monthName = new Date().toLocaleString('default', { month: 'long' });
        const year = new Date().getFullYear();

        container.innerHTML = `
            <div class="report-header" style="margin-bottom: 24px;">
                <h1>Monthly Report</h1>
                <p class="text-muted">${monthName} ${year}</p>
            </div>
            
            <div class="overall-progress-card card" style="text-align: center;">
                <h2>Overall Progress</h2>
                <div style="position: relative; width: 160px; height: 160px; margin: 20px auto;">
                    <canvas id="overall-chart"></canvas>
                    <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 24px; font-weight: 700;">
                        <span id="overall-percentage">0%</span>
                    </div>
                </div>
            </div>

            <div id="subject-reports">
                <!-- Subject reports injected here -->
            </div>
        `;

        try {
            const subjectData =
                await api.getSubjectProgress();


            // ----------------------------------------------------
            // Calculate overall monthly progress
            // ----------------------------------------------------

            let totalValue = 0;

            let completedValue = 0;


            subjectData.forEach(
                subject => {

                    totalValue +=
                        Number(
                            subject.valueTotal
                        ) || 0;

                    completedValue +=
                        Number(
                            subject.valueCompleted
                        ) || 0;

                }
            );


            let overallPercentage = 0;


            if (
                totalValue > 0
            ) {

                overallPercentage =
                    Math.round(
                        (
                            completedValue /
                            totalValue
                        ) * 100
                    );

            }


            overallPercentage =
                Math.min(
                    overallPercentage,
                    100
                );


            // ----------------------------------------------------
            // Update overall chart
            // ----------------------------------------------------

            reportController.renderChart(
                overallPercentage
            );


            document.getElementById(
                'overall-percentage'
            ).innerText =
                `${overallPercentage}%`;


            // ----------------------------------------------------
            // Render subjects
            // ----------------------------------------------------

            reportController.renderSubjects(
                subjectData
            );

        } catch (error) {
            document.getElementById('subject-reports').innerHTML = `
                <div class="empty-state">
                    <p class="text-muted">Could not load report data.</p>
                </div>
            `;
        }
    },

    renderChart: (percentage) => {
        const ctx = document.getElementById('overall-chart');
        if (!ctx) return;

        if (reportController.chartInstance) {
            reportController.chartInstance.destroy();
        }

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#6366F1';
        const emptyColor = isDark ? '#334155' : '#E2E8F0';

        reportController.chartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [percentage, 100 - percentage],
                    backgroundColor: [primaryColor, emptyColor],
                    borderWidth: 0,
                    borderRadius: [10, 0]
                }]
            },
            options: {
                cutout: '80%',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: false }
                },
                animation: { animateScale: true }
            }
        });
    },

    renderSubjects: (subjects) => {
        const container = document.getElementById('subject-reports');
        if (!subjects || subjects.length === 0) {
            container.innerHTML = `<p class="text-muted text-center" style="margin-top: 30px;">No subject data available.</p>`;
            return;
        }

        let html = '';
        subjects.forEach(sub => {
            const unitLabel = sub.type === 'QUESTIONS' ? 'Questions' : 'Study Hours';

            html += `
                <div class="subject-card card">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                        <h2 style="margin: 0; font-size: 18px;">${sub.subject}</h2>
                        <span class="text-muted" style="font-size: 14px; font-weight: 600;">${sub.percentage}%</span>
                    </div>
                    
                    <div style="display: flex; justify-content: space-between; margin-bottom: 16px; font-size: 14px;">
                        <div style="display: flex; flex-direction: column;">
                            <span class="text-muted">Topics Completed</span>
                            <strong>${sub.topicsCompleted} / ${sub.totalTopics}</strong>
                        </div>
                        <div style="display: flex; flex-direction: column; text-align: right;">
                            <span class="text-muted">${unitLabel}</span>
                            <strong>${sub.valueCompleted} / ${sub.valueTotal}</strong>
                        </div>
                    </div>
                    
                    <div style="margin-top: 20px; border-top: 1px solid var(--border-color); padding-top: 16px;">
            `;

            sub.topics.forEach(topic => {
                const statusClass = `status-${topic.status.toLowerCase()}`;

                let percent = 0;
                if (topic.target > 0) {
                    percent = Math.round((topic.completed / topic.target) * 100);
                }

                html += `
                    <div style="margin-bottom: 12px;">
                        <div style="display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 4px;">
                            <span>${topic.name}</span>
                            <span class="${statusClass}" style="font-weight: 600; font-size: 12px;">
                                ${topic.status === 'COMPLETED' ? 'COMPLETED' : (topic.status === 'PENDING' ? 'PENDING' : percent + '%')}
                            </span>
                        </div>
                        <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">
                            <span>${topic.completed} / ${topic.target}</span>
                        </div>
                        <div class="progress-container" style="height: 6px; margin-top: 0;">
                            <div class="progress-bar ${topic.status === 'COMPLETED' ? 'bg-completed' : ''}" style="width: ${percent}%;"></div>
                        </div>
                    </div>
                `;
            });

            html += `
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }
};

window.reportController = reportController;
