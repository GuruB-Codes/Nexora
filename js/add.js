const addController = {
    topics: [],

    formatDateDisplay: (date) => {
        // e.g. 11 Aug 2026
        const options = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' };
        return date.toLocaleDateString('en-GB', options);
    },

    calculateToDate: (fromDateStr) => {
        if (!fromDateStr) return '';
        const [yearStr, monthStr, dayStr] = fromDateStr.split('-');
        const year = parseInt(yearStr, 10);
        const month = parseInt(monthStr, 10) - 1; // 0-indexed
        const day = parseInt(dayStr, 10);
        
        const toDate = new Date(Date.UTC(year, month + 1, day));
        
        // Handle month overflow (e.g. Jan 31 -> Mar 3)
        if (toDate.getUTCMonth() !== (month + 1) % 12) {
            toDate.setUTCDate(0); // Cap to last day of target month
        }
        
        // Subtract 1 day
        toDate.setUTCDate(toDate.getUTCDate() - 1);
        
        return toDate.toISOString().split('T')[0];
    },

    updatePeriodDisplay: () => {
        const fromVal = document.getElementById('plan-from-date').value;
        const toVal = document.getElementById('plan-to-date').value;
        const previewEl = document.getElementById('study-period-preview');
        
        if (!fromVal || !toVal) {
            previewEl.innerHTML = '';
            return;
        }

        const fromDate = new Date(fromVal);
        const toDate = new Date(toVal);
        
        if (toDate < fromDate) {
            previewEl.innerHTML = '<span style="color: var(--error); font-size: 14px; font-weight: 500;">To Date must be after From Date.</span>';
            return;
        }

        // Calculate days difference (inclusive)
        const diffTime = Math.abs(toDate - fromDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

        previewEl.innerHTML = `
            <div style="font-size: 14px; color: var(--text-muted); background: var(--bg-main); border: 1px solid var(--border-color); padding: 12px 16px; border-radius: 8px;">
                <div style="margin-bottom: 4px; font-weight: 600;">Study Period</div>
                <div>${addController.formatDateDisplay(fromDate)} &rarr; ${addController.formatDateDisplay(toDate)}</div>
                <div style="margin-top: 4px; color: var(--text-main); font-weight: 600;">${diffDays} study days</div>
            </div>
        `;
    },

    onFromDateChange: () => {
        const fromVal = document.getElementById('plan-from-date').value;
        const toInput = document.getElementById('plan-to-date');
        toInput.value = addController.calculateToDate(fromVal);
        addController.updatePeriodDisplay();
    },

    onToDateChange: () => {
        addController.updatePeriodDisplay();
    },

    render: async () => {
        const container = document.getElementById('view-add');
        
        // Initialize with one empty topic
        addController.topics = [{ id: Date.now(), name: '', target: '' }];
        
        const currentDate = new Date();
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const day = String(currentDate.getDate()).padStart(2, '0');
        const todayStr = `${year}-${month}-${day}`;
        const defaultToDateStr = addController.calculateToDate(todayStr);

        container.innerHTML = `
            <div class="add-header" style="margin-bottom: 24px;">
                <h1>Create Study Plan</h1>
                <p class="text-muted">Plan your study targets for your custom period.</p>
            </div>
            
            <div class="card form-card">
                <div class="form-group" style="margin-bottom: 16px;">
                    <label for="plan-subject" style="display: block; margin-bottom: 8px; font-weight: 600;">Subject</label>
                    <input type="text" id="plan-subject" placeholder="e.g. DSA, DBMS, Mathematics" style="width: 100%; padding: 12px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-main); color: var(--text-main); font-family: var(--font-family);">
                </div>
                
                <div style="display: flex; gap: 16px; margin-bottom: 8px;">
                    <div class="form-group" style="flex: 1;">
                        <label for="plan-from-date" style="display: block; margin-bottom: 8px; font-weight: 600;">From Date</label>
                        <input type="date" id="plan-from-date" value="${todayStr}" onchange="addController.onFromDateChange()" style="width: 100%; padding: 12px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-main); color: var(--text-main); font-family: var(--font-family);">
                    </div>
                    <div class="form-group" style="flex: 1;">
                        <label for="plan-to-date" style="display: block; margin-bottom: 8px; font-weight: 600;">To Date</label>
                        <input type="date" id="plan-to-date" value="${defaultToDateStr}" onchange="addController.onToDateChange()" style="width: 100%; padding: 12px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-main); color: var(--text-main); font-family: var(--font-family);">
                    </div>
                </div>
                
                <div id="study-period-preview" style="margin-bottom: 16px;"></div>

                <div class="form-group" style="margin-bottom: 24px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600;">Plan Type</label>
                    <div style="display: flex; gap: 12px;">
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                            <input type="radio" name="plan-type" value="QUESTIONS" checked onchange="addController.updateUnitLabels()"> Questions
                        </label>
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                            <input type="radio" name="plan-type" value="HOURS" onchange="addController.updateUnitLabels()"> Study Hours
                        </label>
                    </div>
                </div>
                
                <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 24px 0;">
                
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <h3 style="margin: 0;">Topics</h3>
                </div>
                
                <div id="topics-container">
                    <!-- Topics rendered here -->
                </div>
                
                <button class="btn btn-secondary btn-block" style="margin-top: 16px; border-style: dashed;" onclick="addController.addTopic()">
                    <i class="ph ph-plus"></i> Add Topic
                </button>
            </div>
            
            <button id="btn-create-plan" class="btn btn-primary btn-block" style="margin-top: 24px; padding: 16px; font-size: 16px;" onclick="addController.submitPlan()">
                CREATE PLAN
            </button>
        `;

        addController.updatePeriodDisplay();
        addController.renderTopics();
    },

    updateUnitLabels: () => {
        const type = document.querySelector('input[name="plan-type"]:checked').value;
        const labels = document.querySelectorAll('.topic-target-label');
        labels.forEach(label => {
            label.innerText = type === 'QUESTIONS' ? 'Target (Q)' : 'Target (Hrs)';
        });
    },

    renderTopics: () => {
        const container = document.getElementById('topics-container');
        const type = document.querySelector('input[name="plan-type"]:checked')?.value || 'QUESTIONS';
        const targetLabel = type === 'QUESTIONS' ? 'Target (Q)' : 'Target (Hrs)';

        container.innerHTML = '';
        addController.topics.forEach((topic, index) => {
            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.gap = '12px';
            row.style.marginBottom = '12px';
            row.style.alignItems = 'flex-end';
            
            row.innerHTML = `
                <div style="flex: 2;">
                    ${index === 0 ? '<label style="display: block; margin-bottom: 4px; font-size: 12px; color: var(--text-muted);">Topic Name</label>' : ''}
                    <input type="text" placeholder="Topic name" value="${topic.name}" 
                           onchange="addController.updateTopic(${topic.id}, 'name', this.value)"
                           style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-main); color: var(--text-main);">
                </div>
                <div style="flex: 1;">
                    ${index === 0 ? `<label class="topic-target-label" style="display: block; margin-bottom: 4px; font-size: 12px; color: var(--text-muted);">${targetLabel}</label>` : ''}
                    <input type="number" placeholder="0" value="${topic.target}" min="1" step="${type === 'HOURS' ? '0.5' : '1'}"
                           onchange="addController.updateTopic(${topic.id}, 'target', this.value)"
                           style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-main); color: var(--text-main);">
                </div>
                <div>
                    <button class="btn btn-secondary" style="padding: 10px; color: var(--error); border-color: var(--border-color);" onclick="addController.removeTopic(${topic.id})" ${addController.topics.length === 1 ? 'disabled style="opacity:0.5;"' : ''}>
                        <i class="ph ph-trash"></i>
                    </button>
                </div>
            `;
            container.appendChild(row);
        });
    },

    addTopic: () => {
        addController.topics.push({ id: Date.now(), name: '', target: '' });
        addController.renderTopics();
    },

    removeTopic: (id) => {
        if (addController.topics.length <= 1) return;
        addController.topics = addController.topics.filter(t => t.id !== id);
        addController.renderTopics();
    },

    updateTopic: (id, field, value) => {
        const topic = addController.topics.find(t => t.id === id);
        if (topic) {
            topic[field] = value;
        }
    },

    submitPlan: async () => {
        const subject = document.getElementById('plan-subject').value.trim();
        const fromDateVal = document.getElementById('plan-from-date').value;
        const toDateVal = document.getElementById('plan-to-date').value;
        const type = document.querySelector('input[name="plan-type"]:checked').value;

        if (!subject) {
            app.showToast('Please enter a subject', 'error');
            return;
        }
        
        if (!fromDateVal || !toDateVal) {
            app.showToast('Please select both from and to dates', 'error');
            return;
        }

        const fromDate = new Date(fromDateVal);
        const toDate = new Date(toDateVal);
        
        if (toDate < fromDate) {
            app.showToast('To Date must be after From Date', 'error');
            return;
        }

        const validTopics = addController.topics.filter(t => t.name.trim() !== '' && t.target > 0);
        if (validTopics.length === 0) {
            app.showToast('Please add at least one valid topic with a target', 'error');
            return;
        }

        const btn = document.getElementById('btn-create-plan');
        const prevText = btn.innerText;
        btn.innerText = 'Creating...';
        btn.disabled = true;

        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const fallbackMonth = monthNames[fromDate.getUTCMonth()];
        const fallbackYear = fromDate.getUTCFullYear();

        const planData = {
            subject, 
            month: fallbackMonth, 
            year: fallbackYear,
            from_date: fromDateVal,
            to_date: toDateVal,
            type,
            topics: validTopics.map(t => ({ name: t.name.trim(), target: parseFloat(t.target) }))
        };

        try {
            await api.createPlan(planData);
            
            // Show success modal overlay logic
            document.getElementById('view-add').innerHTML = `
                <div style="text-align: center; padding: 60px 20px;">
                    <i class="ph ph-rocket" style="font-size: 64px; color: var(--primary); margin-bottom: 24px;"></i>
                    <h2 style="margin-bottom: 16px;">Your study plan is ready 🎉</h2>
                    <p class="text-muted" style="margin-bottom: 32px;">Your daily tasks have been generated successfully.</p>
                    <button class="btn btn-primary btn-block" onclick="app.navigateTo('home')">View Today's Tasks</button>
                    <button class="btn btn-secondary btn-block" style="margin-top: 12px;" onclick="addController.render()">Create Another Plan</button>
                </div>
            `;
            
        } catch (error) {
            app.showToast(error.message, 'error');
            btn.innerText = prevText;
            btn.disabled = false;
        }
    }
};

window.addController = addController;
