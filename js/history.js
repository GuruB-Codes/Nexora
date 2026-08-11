const historyController = {
    render: async () => {
        const container = document.getElementById('view-history');
        
        container.innerHTML = `
            <div class="history-header" style="margin-bottom: 24px;">
                <h1>Study History</h1>
                <p class="text-muted">Review your past performance.</p>
            </div>
            
            <div id="history-list">
                <!-- Timeline injected here -->
            </div>
        `;

        try {
            const historyData = await api.getHistory();
            historyController.renderTimeline(historyData);
        } catch (error) {
            document.getElementById('history-list').innerHTML = `
                <div class="empty-state">
                    <p class="text-muted">Could not load history.</p>
                </div>
            `;
        }
    },

    renderTimeline: (historyList) => {
        const container = document.getElementById('history-list');
        
        if (!historyList || historyList.length === 0) {
            container.innerHTML = `
                <div class="empty-state card" style="text-align: center; padding: 40px 20px;">
                    <i class="ph ph-clock-user" style="font-size: 48px; color: var(--text-muted); margin-bottom: 16px;"></i>
                    <h3>No History Yet</h3>
                    <p class="text-muted">Your completed tasks will appear here.</p>
                </div>
            `;
            return;
        }

        let html = '';
        
        historyList.forEach(day => {
            html += `
                <div class="history-day card" style="position: relative; border-left: 4px solid var(--primary); border-radius: 0 16px 16px 0; margin-left: 4px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                        <div>
                            <span class="text-muted" style="font-size: 12px; font-weight: 700; letter-spacing: 1px;">DAY ${day.dayNum}</span>
                            <h3 style="margin: 4px 0 0 0;">${day.date}</h3>
                        </div>
                        <div style="text-align: right;">
                            <span style="font-size: 20px; font-weight: 700; color: ${day.dayProgress === 100 ? 'var(--accent)' : 'var(--text-main)'}">${day.dayProgress}%</span>
                            <div class="text-muted" style="font-size: 12px;">Day Progress</div>
                        </div>
                    </div>
                    
                    <div class="history-items">
            `;

            day.items.forEach(item => {
                const statusClass = `status-${item.status.toLowerCase()}`;
                
                html += `
                        <div style="background: var(--bg-main); padding: 12px; border-radius: 8px; margin-bottom: 8px;">
                            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                                <div>
                                    <div style="font-size: 11px; font-weight: 600; text-transform: uppercase; color: var(--text-muted);">${item.subject}</div>
                                    <div style="font-weight: 600; font-size: 14px;">${item.topic}</div>
                                </div>
                                <span class="${statusClass}" style="font-size: 11px; font-weight: 700;">${item.status}</span>
                            </div>
                            <div class="text-muted" style="font-size: 13px;">
                                ${item.completed} / ${item.target} ${item.unit}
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

window.historyController = historyController;
