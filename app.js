const app = {
    currentScreen: null,
    userRole: null, // 'user' | 'admin' | null
    
    routes: {
        'login': 'screens/login.html',
        'register': 'screens/register.html',
        'tutorial': 'screens/tutorial.html',
        'reset': 'screens/reset.html',
        
        // User screens
        'user_home': 'screens/user_home.html',
        'note_edit': 'screens/note_edit.html',
        'note_view': 'screens/note_view.html',
        'note_print': 'screens/note_print.html',
        'ai_hearing': 'screens/ai_hearing.html',
        'expert_list': 'screens/expert_list.html',
        'expert_detail': 'screens/expert_detail.html',
        'user_settings': 'screens/user_settings.html',
        
        // Admin screens
        'admin_home': 'screens/admin_home.html',
        'expert_settings': 'screens/expert_settings.html',
        'expert_edit': 'screens/expert_edit.html',
        'user_manage': 'screens/user_manage.html',
        'note_manage': 'screens/note_manage.html',
        'ai_settings': 'screens/ai_settings.html',
        'ai_edit': 'screens/ai_edit.html',
        'item_settings': 'screens/item_settings.html',
        'item_edit': 'screens/item_edit.html'
    },

    init: function() {
        // Handle hash changes
        window.addEventListener('hashchange', () => this.handleRoute());
        
        // Initial route
        const hash = window.location.hash.slice(1);
        if (!hash) {
            window.location.hash = 'login';
        } else {
            this.handleRoute();
        }
    },

    handleRoute: function() {
        const hash = window.location.hash.slice(1) || 'login';
        
        // Guard for admin screens if not logged in as admin
        if (hash.startsWith('admin_') && this.userRole !== 'admin') {
            console.warn('Unauthorized access to admin screen');
            // Allow for now for easier testing, but in real app would redirect
            // this.navigate('login');
        }
        
        this.loadScreen(hash);
    },

    navigate: function(screenId) {
        window.location.hash = screenId;
    },
    
    goHome: function() {
        if (this.userRole === 'admin') {
            this.navigate('admin_home');
        } else if (this.userRole === 'user') {
            this.navigate('user_home');
        } else {
            this.navigate('login');
        }
    },

    loadScreen: async function(screenId) {
        if (!this.routes[screenId]) {
            console.error('Route not found:', screenId);
            return;
        }

        const path = this.routes[screenId];
        const main = document.getElementById('app-main');
        
        // Show loading state
        main.innerHTML = '<div class="text-center" style="margin-top: 5rem;"><span class="material-icons" style="font-size: 48px; color: var(--color-primary); animation: spin 1s infinite linear;">sync</span></div>';

        try {
            // Simulate network delay for realistic feel
            await new Promise(r => setTimeout(r, 100));
            
            const response = await fetch(path);
            if (!response.ok) throw new Error('Failed to load screen');
            const html = await response.text();
            
            // Render content
            main.style.opacity = '0';
            main.innerHTML = html;
            
            // Trigger animation
            requestAnimationFrame(() => {
                main.style.opacity = '1';
            });
            
            this.currentScreen = screenId;
            this.updateHeaderState(screenId);
            window.scrollTo(0, 0);
            
            // Close menu if open
            const menu = document.getElementById('app-menu');
            if (menu.classList.contains('open')) {
                this.toggleMenu();
            }
            
        } catch (error) {
            console.error('Error loading screen:', error);
            main.innerHTML = `<div class="text-center text-danger" style="margin-top: 2rem;">
                <span class="material-icons" style="font-size: 48px;">error_outline</span>
                <p>Error loading screen.</p>
                <small>${path}</small>
            </div>`;
        }
    },

    updateHeaderState: function(screenId) {
        const header = document.getElementById('app-header');
        const noHeaderScreens = ['login', 'register', 'reset', 'tutorial'];
        
        if (noHeaderScreens.includes(screenId)) {
            header.classList.add('hidden');
        } else {
            header.classList.remove('hidden');
            this.updateMenu(screenId);
        }
    },

    toggleMenu: function() {
        const menu = document.getElementById('app-menu');
        menu.classList.toggle('open');
    },

    updateMenu: function(screenId) {
        const menuList = document.getElementById('menu-items');
        menuList.innerHTML = '';
        
        let items = [];
        
        // Determine role based on current screen if not set (for direct link access testing)
        if (!this.userRole) {
            if (screenId.startsWith('admin_') || screenId.includes('_manage') || screenId.includes('_settings')) {
                this.userRole = 'admin';
            } else if (screenId !== 'login' && screenId !== 'register') {
                this.userRole = 'user';
            }
        }
        
        if (this.userRole === 'admin') {
            items = [
                { label: 'ホーム', action: "app.navigate('admin_home')" },
                { label: '専門家設定', action: "app.navigate('expert_settings')" },
                { label: '利用者アカウント管理', action: "app.navigate('user_manage')" },
                { label: 'ノート管理', action: "app.navigate('note_manage')" },
                { label: 'AIヒアリング設定', action: "app.navigate('ai_settings')" },
                { label: 'ノート入力内容編集', action: "app.navigate('item_settings')" },
                { label: 'ログアウト', action: "app.logout()", class: "menu-logout" }
            ];
        } else {
            // User role
            items = [
                { label: 'ホーム', action: "app.navigate('user_home')" },
                { label: 'ノートを書く', action: "app.navigate('note_edit')" },
                { label: 'ノートを見る', action: "app.navigate('note_view')" },
                { label: 'ノートを印刷・送る', action: "app.navigate('note_print')" },
                { label: '専門家に相談する', action: "app.navigate('expert_list')" },
                { label: 'その他設定', action: "app.navigate('user_settings')" },
                { label: 'ログアウト', action: "app.logout()", class: "menu-logout" }
            ];
        }

        items.forEach(item => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = item.label;
            // Use href="javascript:void(0)" to prevent default link behavior but keep pointer style
            a.href = "javascript:void(0)";
            a.onclick = (e) => {
                e.preventDefault();
                // Execute action
                const fn = new Function(item.action);
                fn();
            };
            
            if (item.class) {
                a.classList.add(item.class);
                if (item.class === 'menu-logout') {
                    a.style.color = 'var(--color-error)';
                }
            }
            
            li.appendChild(a);
            menuList.appendChild(li);
        });
    },

    login: function(role) {
        this.userRole = role;
        if (role === 'admin') {
            this.navigate('admin_home');
        } else {
            this.navigate('user_home');
        }
    },

    logout: function() {
        this.userRole = null;
        this.navigate('login');
    },
    
    // Dialog functions
    showDialog: function(title, message, actions = null) {
        const dialog = document.getElementById('app-dialog');
        document.getElementById('dialog-title').textContent = title;
        document.getElementById('dialog-message').textContent = message;
        
        const actionContainer = document.getElementById('dialog-actions');
        actionContainer.innerHTML = '';
        
        if (actions) {
            actions.forEach(action => {
                const btn = document.createElement('button');
                btn.textContent = action.label;
                btn.className = action.class || 'btn btn-primary';
                btn.onclick = () => {
                    if (action.onClick) action.onClick();
                    this.closeDialog();
                };
                actionContainer.appendChild(btn);
            });
        } else {
            const btn = document.createElement('button');
            btn.textContent = '閉じる';
            btn.className = 'btn btn-secondary';
            btn.onclick = () => this.closeDialog();
            actionContainer.appendChild(btn);
        }
        
        dialog.style.display = 'flex';
        // Force reflow
        dialog.offsetHeight;
        dialog.classList.add('show');
    },
    
    closeDialog: function() {
        const dialog = document.getElementById('app-dialog');
        dialog.classList.remove('show');
        setTimeout(() => {
            dialog.style.display = 'none';
        }, 200);
    }
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
