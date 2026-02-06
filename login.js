// Password toggle functionality
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const eyeOpen = document.querySelector('.eye-open');
    const eyeClosed = document.querySelector('.eye-closed');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        eyeOpen.style.display = 'none';
        eyeClosed.style.display = 'block';
    } else {
        passwordInput.type = 'password';
        eyeOpen.style.display = 'block';
        eyeClosed.style.display = 'none';
    }
}

// Form validation
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name;
    const errorElement = document.getElementById(`${fieldName}-error`);
    let isValid = true;
    let errorMessage = '';

    // Clear previous error
    errorElement.classList.remove('show');
    field.style.borderColor = '#e9ecef';

    // Email validation
    if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            errorMessage = 'Please enter a valid email address';
            isValid = false;
        }
    }

    // Required field validation
    if (field.hasAttribute('required') && !value) {
        errorMessage = `${field.labels[0].textContent} is required`;
        isValid = false;
    }

    if (!isValid) {
        errorElement.textContent = errorMessage;
        errorElement.classList.add('show');
        field.style.borderColor = '#dc3545';
    }

    return isValid;
}

// Social login functionality
function socialLogin(provider) {
    const btn = event.target.closest('.social-btn');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
            <path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2"/>
        </svg>
        Connecting to ${provider.charAt(0).toUpperCase() + provider.slice(1)}...
    `;
    btn.disabled = true;
    
    // Simulate social login
    setTimeout(() => {
        showMessage(`Successfully connected with ${provider.charAt(0).toUpperCase() + provider.slice(1)}!`, 'success');
        btn.innerHTML = originalText;
        btn.disabled = false;
        
        // Simulate redirect
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    }, 2000);
}

// Show success/error messages
function showMessage(message, type = 'success') {
    // Remove existing messages
    const existingMessage = document.querySelector('.success-message, .error-message-global');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'success' ? 'success-message show' : 'error-message-global show';
    messageDiv.textContent = message;
    
    const form = document.querySelector('.login-form');
    form.appendChild(messageDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// Form submission
async function handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('.login-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnSpinner = submitBtn.querySelector('.btn-spinner');
    
    // Validate all fields
    const fields = form.querySelectorAll('input[required], input[type="email"]');
    let isFormValid = true;
    
    fields.forEach(field => {
        if (!validateField(field)) {
            isFormValid = false;
        }
    });
    
    if (!isFormValid) {
        showMessage('Please fix the errors above', 'error');
        return;
    }
    
    // Show loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnSpinner.style.display = 'inline';
    
    try {
        // Simulate login API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Check credentials (demo purposes)
        const email = form.email.value;
        const password = form.password.value;
        
        if (email === 'demo@aiacademy.com' && password === 'demo123') {
            showMessage('Login successful! Redirecting to dashboard...', 'success');
            
            // Simulate redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            throw new Error('Invalid credentials');
        }
        
    } catch (error) {
        showMessage('Invalid email or password. Try demo@aiacademy.com / demo123', 'error');
    } finally {
        // Reset button state
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        btnSpinner.style.display = 'none';
    }
}

// Initialize form validation and submission
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    const fields = form.querySelectorAll('input[required], input[type="email"]');
    
    // Add real-time validation
    fields.forEach(field => {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => {
            if (field.style.borderColor === 'rgb(220, 53, 69)') {
                validateField(field);
            }
        });
    });
    
    // Handle form submission
    form.addEventListener('submit', handleLogin);
    
    // Add demo credentials hint
    setTimeout(() => {
        showMessage('Demo credentials: demo@aiacademy.com / demo123', 'success');
    }, 1000);
});