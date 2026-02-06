// Password toggle functionality
function togglePassword(inputId) {
    const passwordInput = document.getElementById(inputId);
    const eyeOpen = passwordInput.nextElementSibling.querySelector('.eye-open');
    const eyeClosed = passwordInput.nextElementSibling.querySelector('.eye-closed');
    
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

// Password strength checker
function checkPasswordStrength(password) {
    const strengthElement = document.getElementById('passwordStrength');
    let strength = 0;
    let message = '';
    
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    strengthElement.className = 'password-strength';
    
    if (password.length === 0) {
        message = '';
    } else if (strength < 3) {
        message = 'Weak password';
        strengthElement.classList.add('weak');
    } else if (strength < 4) {
        message = 'Medium strength';
        strengthElement.classList.add('medium');
    } else {
        message = 'Strong password';
        strengthElement.classList.add('strong');
    }
    
    strengthElement.textContent = message;
    return strength >= 3;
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

    // Required field validation
    if (field.hasAttribute('required') && !value) {
        errorMessage = `${field.labels[0].textContent} is required`;
        isValid = false;
    }
    
    // Email validation
    else if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            errorMessage = 'Please enter a valid email address';
            isValid = false;
        }
    }
    
    // Password validation
    else if (field.name === 'password' && value) {
        if (value.length < 8) {
            errorMessage = 'Password must be at least 8 characters long';
            isValid = false;
        } else if (!checkPasswordStrength(value)) {
            errorMessage = 'Password should contain uppercase, lowercase, and numbers';
            isValid = false;
        }
    }
    
    // Name validation
    else if ((field.name === 'firstName' || field.name === 'lastName') && value) {
        if (value.length < 2) {
            errorMessage = 'Name must be at least 2 characters long';
            isValid = false;
        }
    }
    
    // Reset border for valid fields
    if (isValid && field.style.borderColor === 'rgb(220, 53, 69)') {
        field.style.borderColor = '#e9ecef';
    }
    
    // Terms checkbox validation
    else if (field.name === 'terms' && field.type === 'checkbox') {
        if (!field.checked) {
            errorMessage = 'You must agree to the terms and conditions';
            isValid = false;
        }
    }

    if (!isValid) {
        errorElement.textContent = errorMessage;
        errorElement.classList.add('show');
        field.style.borderColor = '#dc3545';
    }

    return isValid;
}

// Social signup functionality
function socialSignup(provider) {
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
    
    // Simulate social signup
    setTimeout(() => {
        showMessage(`Successfully signed up with ${provider.charAt(0).toUpperCase() + provider.slice(1)}!`, 'success');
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
    
    const form = document.querySelector('.signup-form');
    form.appendChild(messageDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// Form submission
async function handleSignup(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('.signup-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnSpinner = submitBtn.querySelector('.btn-spinner');
    
    // Validate all fields
    const fields = form.querySelectorAll('input[required], select[required], input[type="email"], input[name="password"]');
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
        // Prepare form data
        const formData = {
            firstName: form.firstName.value,
            lastName: form.lastName.value,
            email: form.email.value,
            experience: form.experience.value,
            newsletter: form.newsletter.checked,
            timestamp: new Date().toISOString(),
            source: 'AI Academy Signup'
        };
        
        // Send to n8n webhook
        const response = await fetch('https://royalahm123.app.n8n.cloud/webhook-test/3b136323-da33-4fb6-aef1-d0db9316c3f7', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            showMessage('Account created successfully! Welcome to AI Academy!', 'success');
            
            // Clear form
            form.reset();
            document.getElementById('passwordStrength').textContent = '';
            
            // Simulate redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
        } else {
            throw new Error('Network response was not ok');
        }
        
    } catch (error) {
        showMessage('Something went wrong. Please try again.', 'error');
    } finally {
        // Reset button state
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        btnSpinner.style.display = 'none';
    }
}

// Initialize form validation and submission
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('signupForm');
    const fields = form.querySelectorAll('input[required], select[required], input[type="email"], input[name="password"]');
    const passwordField = document.getElementById('password');
    
    // Add real-time validation
    fields.forEach(field => {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => {
            if (field.style.borderColor === 'rgb(220, 53, 69)') {
                validateField(field);
            }
        });
    });
    
    // Password strength checking
    passwordField.addEventListener('input', () => {
        checkPasswordStrength(passwordField.value);
    });
    
    // Handle form submission
    form.addEventListener('submit', handleSignup);
});