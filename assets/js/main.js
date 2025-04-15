
// Check authentication
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    
    // Display current username
    const user = getCurrentUser();
    if (user) {
        document.getElementById('usernameDisplay').textContent = user.name;
        
        // Only show user management tab for admins
        if (user.role !== 'admin') {
            document.querySelector('.settings-tab[data-tab="users"]').style.display = 'none';
        }
    }
    
    // Set up tab switching
    const tabs = document.querySelectorAll('.settings-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs and content
            document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.settings-tab-content').forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            this.classList.add('active');
            document.getElementById(`${this.dataset.tab}-settings`).classList.add('active');
        });
    });
    
    // Load users
    loadUsers();
    
    // Set up backup/restore functionality
    setupBackupRestore();
    
    // Set up system info
    displaySystemInfo();
    
    // Set up user modal
    setupUserModal();
});

function loadUsers() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userList = document.getElementById('userList');
    
    userList.innerHTML = users.map(user => `
        <li class="user-item">
            <div class="user-info">
                <div class="user-avatar">${user.name.charAt(0)}</div>
                <div>
                    <div class="user-name">${user.name}</div>
                    <div class="user-role">${user.role.toUpperCase()}</div>
                </div>
            </div>
            <div class="user-actions">
                <button class="btn-icon btn-edit" onclick="editUser('${user.username}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon btn-delete" onclick="deleteUser('${user.username}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </li>
    `).join('');
}

function setupBackupRestore() {
    // Download backup
    document.getElementById('downloadBackup').addEventListener('click', function() {
        const data = {
            classes: JSON.parse(localStorage.getItem('classes')) || [],
            modules: JSON.parse(localStorage.getItem('modules')) || [],
            students: JSON.parse(localStorage.getItem('students')) || [],
            users: JSON.parse(localStorage.getItem('users')) || [],
            calendarEvents: JSON.parse(localStorage.getItem('calendarEvents')) || [],
            settings: {
                schoolName: document.getElementById('schoolName').value,
                // Other settings...
            },
            timestamp: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `school_report_backup_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });
    
    // Restore backup
    document.getElementById('restoreBackup').addEventListener('click', function() {
        document.getElementById('backupFile').click();
    });
    
    document.getElementById('backupFile').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        if (confirm('Restoring a backup will overwrite all current data. Continue?')) {
            const reader = new FileReader();
            reader.onload = function(event) {
                try {
                    const data = JSON.parse(event.target.result);
                    
                    if (data.classes) localStorage.setItem('classes', JSON.stringify(data.classes));
                    if (data.modules) localStorage.setItem('modules', JSON.stringify(data.modules));
                    if (data.students) localStorage.setItem('students', JSON.stringify(data.students));
                    if (data.users) localStorage.setItem('users', JSON.stringify(data.users));
                    if (data.calendarEvents) localStorage.setItem('calendarEvents', JSON.stringify(data.calendarEvents));
                    
                    alert('Backup restored successfully!');
                    window.location.reload();
                } catch (error) {
                    alert('Error restoring backup: ' + error.message);
                }
            };
            reader.readAsText(file);
        }
    });
    
    // Clear data
    document.getElementById('clearData').addEventListener('click', function() {
        if (confirm('This will permanently delete all data and cannot be undone. Are you sure?')) {
            localStorage.clear();
            alert('All data has been cleared. The system will now reload.');
            window.location.reload();
        }
    });
}

function displaySystemInfo() {
    // Browser info
    const ua = navigator.userAgent;
    let browserName;
    
    if (ua.includes('Firefox')) browserName = 'Firefox';
    else if (ua.includes('Chrome')) browserName = 'Chrome';
    else if (ua.includes('Safari')) browserName = 'Safari';
    else if (ua.includes('Edge')) browserName = 'Edge';
    else if (ua.includes('Opera')) browserName = 'Opera';
    else browserName = 'Unknown';
    
    document.getElementById('browserInfo').textContent = `${browserName} (${navigator.platform})`;
    
    // Screen resolution
    document.getElementById('screenInfo').textContent = `${window.screen.width} × ${window.screen.height}`;
    
    // Local storage
    let totalSize = 0;
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const value = localStorage.getItem(key);
        totalSize += key.length + value.length;
    }
    document.getElementById('storageInfo').textContent = `${(totalSize / 1024).toFixed(2)} KB used`;
}

function setupUserModal() {
    const modal = document.getElementById('userModal');
    const addBtn = document.getElementById('addUserBtn');
    const closeBtn = document.querySelector('#userModal .close');
    const cancelBtn = document.getElementById('cancelUserBtn');
    
    addBtn.onclick = function() {
        modal.style.display = 'block';
    }
    
    closeBtn.onclick = function() {
        modal.style.display = 'none';
    }
    
    cancelBtn.onclick = function() {
        modal.style.display = 'none';
    }
    
    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    }
    
    // Handle form submission
    document.getElementById('userForm').onsubmit = function(e) {
        e.preventDefault();
        addNewUser();
        modal.style.display = 'none';
        this.reset();
    };

     // Handle sign up form submissio
     document.getElementById('userSignUp').onsubmit = function(e) {
        e.preventDefault();
        userSign();
        this.reset();
    };

}

function addNewUser() {
    const name = document.getElementById('userName').value;
    const email = document.getElementById('userEmail').value;
    const username = document.getElementById('userUsername').value;
    const password = document.getElementById('userPassword').value;
    const role = document.getElementById('userRole').value;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const newUser = {
        id: 'user-' + Date.now(),
        name,
        email,
        username,
        password, // In real app, hash the password
        role
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    loadUsers();
    if(loadUsers()){
        alert("successful");
    }else{
        alert("not successful");
    }
}

// function of signup new user on our platform

function addNewUser() {
    const name = document.getElementById('userName').value;
    const email = document.getElementById('userEmail').value;
    const username = document.getElementById('userUsername').value;
    const password = document.getElementById('userPassword').value;
    const role = 'Student';
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const newUser = {
        id: 'user-' + Date.now(),
        name,
        email,
        username,
        password, // In real app, hash the password
        role
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    loadUsers();
    
}

function editUser(username) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === username);
    
    if (user) {
        const modal = document.getElementById('userModal');
        const form = document.getElementById('userForm');
        
        // Fill form with user data
        document.querySelector('#userModal .modal-header h3').textContent = 'Edit User';
        document.getElementById('userName').value = user.name;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userUsername').value = user.username;
        document.getElementById('userPassword').value = ''; // Don't show password
        document.getElementById('userRole').value = user.role;
        
        // Change submit button text
        document.querySelector('#userForm button[type="submit"]').textContent = 'Update User';
        
        // Handle form submission
        form.onsubmit = function(e) {
            e.preventDefault();
            
            // Update user
            user.name = document.getElementById('userName').value;
            user.email = document.getElementById('userEmail').value;
            user.role = document.getElementById('userRole').value;
            
            // Only update password if changed
            const newPassword = document.getElementById('userPassword').value;
            if (newPassword) {
                user.password = newPassword; // In real app, hash the password
            }
            
            localStorage.setItem('users', JSON.stringify(users));
            loadUsers();
            modal.style.display = 'none';
            form.reset();
        };
        
        // Show modal
        modal.style.display = 'block';
    }
}

function deleteUser(username) {
    if (confirm('Are you sure you want to delete this user?')) {
        let users = JSON.parse(localStorage.getItem('users')) || [];
        users = users.filter(u => u.username !== username);
        localStorage.setItem('users', JSON.stringify(users));
        loadUsers();
    }
}

