// Core Application Logic & Router

const app = {
    currentView: null,
    
    init: () => {
        // Initialize Theme
        app.initTheme();

        // Setup Navigation
        app.setupNavigation();
        
        // Initial route
        app.navigateTo('home');
    },

    initTheme: () => {
        const savedTheme = localStorage.getItem('nexora_theme');
        if (savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
    },

    setupNavigation: () => {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const target = item.getAttribute('data-target');
                app.navigateTo(target);
            });
        });
    },

    navigateTo: async (viewName) => {
        if (app.currentView === viewName) return;

        // Update nav UI
        document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.nav-item[data-target="${viewName}"]`).classList.add('active');

        // Hide current view, show skeleton
        document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
        document.querySelector('.view-skeleton').classList.add('active');

        app.currentView = viewName;

        try {
            // Load appropriate controller based on viewName
            switch(viewName) {
                case 'home':
                    if (window.homeController) await homeController.render();
                    break;
                case 'report':
                    if (window.reportController) await reportController.render();
                    break;
                case 'add':
                    if (window.addController) await addController.render();
                    break;
                case 'history':
                    if (window.historyController) await historyController.render();
                    break;
                case 'profile':
                    if (window.profileController) await profileController.render();
                    break;
            }
        } catch (error) {
            app.showToast(error.message, 'error');
        } finally {
            // Hide skeleton, show actual view
            document.querySelector('.view-skeleton').classList.remove('active');
            document.getElementById(`view-${viewName}`).classList.add('active');
        }
    },

    showToast: (message, type = 'success') => {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'ph-check-circle' : 'ph-warning-circle';
        toast.innerHTML = `<i class="ph ${icon}"></i> <span>${message}</span>`;
        
        container.appendChild(toast);
        
        // Remove after animation completes (3s total)
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3000);
    }
};

// Start app when DOM is ready
document.addEventListener('DOMContentLoaded', app.init);
