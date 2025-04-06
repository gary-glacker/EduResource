// Authentication functions
function authenticateUser(username, password) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find(
    (u) => u.username === username && u.password === password
  );
  return user !== undefined;
}

function getCurrentUser() {
  const username = sessionStorage.getItem("currentUser");
  if (!username) return null;

  const users = JSON.parse(localStorage.getItem("users")) || [];
  return users.find((u) => u.username === username);
}

function logout() {
  sessionStorage.removeItem("currentUser");
  window.location.href = "login.html";
}

function checkAuth() {
  if (!sessionStorage.getItem("currentUser")) {
    window.location.href = "login.html";
  }
}

// Role-based access control
function hasPermission(requiredRole) {
  const user = getCurrentUser();
  if (!user) return false;

  if (user.role === "admin") return true;
  return user.role === requiredRole;
}

// Password reset functionality
function requestPasswordReset(email) {
  // In a real app, this would send an email with reset link
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find((u) => u.email === email);

  if (user) {
    // Generate reset token (simplified for demo)
    const resetToken = "reset-" + Math.random().toString(36).substr(2, 9);
    user.resetToken = resetToken;
    localStorage.setItem("users", JSON.stringify(users));

    // Show success message (in real app, would send email)
    alert(`Password reset link has been sent to ${email}`);
    return true;
  }

  alert("No user found with that email address");
  return false;
}

function resetPassword(token, newPassword) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find((u) => u.resetToken === token);

  if (user) {
    user.password = newPassword; // In real app, hash the password
    delete user.resetToken;
    localStorage.setItem("users", JSON.stringify(users));
    return true;
  }

  return false;
}
