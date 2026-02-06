// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger?.classList.remove('active');
        navMenu?.classList.remove('active');
    });
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// UTM Parameter Capture
function captureUTMParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const utmFields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
    
    utmFields.forEach(field => {
        const value = urlParams.get(field);
        const input = document.getElementById(field);
        if (input && value) {
            input.value = value;
        }
    });
}

// Form Validation
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name;
    const errorElement = document.getElementById(`${fieldName}-error`);
    let isValid = true;
    let errorMessage = '';

    // Clear previous error
    errorElement.classList.remove('show');
    field.classList.remove('error');

    // Required field validation
    if (field.hasAttribute('required') && !value) {
        errorMessage = `${field.labels[0].textContent.replace('*', '').trim()} is required`;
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
    
    // Phone validation (optional but if provided, should be valid)
    else if (field.type === 'tel' && value) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''))) {
            errorMessage = 'Please enter a valid phone number';
            isValid = false;
        }
    }

    if (!isValid) {
        errorElement.textContent = errorMessage;
        errorElement.classList.add('show');
        field.classList.add('error');
    }

    return isValid;
}

// Real-time validation
function setupFormValidation() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const fields = form.querySelectorAll('input[required], select[required], textarea[required], input[type="email"], input[type="tel"]');
    
    fields.forEach(field => {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => {
            if (field.classList.contains('error')) {
                validateField(field);
            }
        });
    });
}

// reCAPTCHA v3
async function executeRecaptcha() {
    return new Promise((resolve) => {
        grecaptcha.ready(() => {
            grecaptcha.execute('6LcXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX', {action: 'submit'})
                .then(token => resolve(token));
        });
    });
}

// Form submission
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('.submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnSpinner = submitBtn.querySelector('.btn-spinner');
    
    // Validate all fields
    const fields = form.querySelectorAll('input[required], select[required], textarea[required], input[type="email"], input[type="tel"]');
    let isFormValid = true;
    
    fields.forEach(field => {
        if (!validateField(field)) {
            isFormValid = false;
        }
    });
    
    if (!isFormValid) {
        showToast('Please fix the errors above', 'error');
        return;
    }
    
    // Show loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnSpinner.style.display = 'inline';
    
    try {
        // Get reCAPTCHA token
        const recaptchaToken = await executeRecaptcha();
        document.getElementById('recaptcha_token').value = recaptchaToken;
        
        // Prepare form data
        const formData = {
            name: form.name.value,
            email: form.email.value,
            phone: form.phone.value || '',
            interest: form.interest.value,
            message: form.message.value,
            utm_source: form.utm_source.value || '',
            utm_medium: form.utm_medium.value || '',
            utm_campaign: form.utm_campaign.value || '',
            timestamp: new Date().toISOString(),
            source: 'AI Academy Contact Form'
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
            // Show success
            showSuccessMessage(form);
            form.reset();
        } else {
            throw new Error('Network response was not ok');
        }
        
    } catch (error) {
        showToast('Something went wrong. Please try again.', 'error');
    } finally {
        // Reset button state
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        btnSpinner.style.display = 'none';
    }
}

// Success message and toast
function showSuccessMessage(form) {
    const interest = form.querySelector('#interest').value;
    let message = 'Thank you for your interest! ';
    let expectation = '';
    
    switch(interest) {
        case 'mini-course':
            message += 'Your free mini course access has been sent to your email.';
            expectation = 'Check your inbox for course access and start learning immediately!';
            break;
        case 'full-course':
            message += 'We\'ll send you detailed course information shortly.';
            expectation = 'Expect an email within 24 hours with course details and enrollment options.';
            break;
        case 'consulting':
            message += 'Our AI consultant will reach out to schedule your session.';
            expectation = 'You\'ll receive a calendar link within 2 business hours to book your consultation.';
            break;
        default:
            message += 'We\'ll be in touch soon!';
            expectation = 'Expect to hear from us within 24 hours.';
    }
    
    showToast(message, 'success');
    
    // Show detailed success message
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message show';
    successDiv.innerHTML = `
        <h4>What happens next?</h4>
        <p>${expectation}</p>
        <p><strong>Confirmation email sent to:</strong> ${form.querySelector('#email').value}</p>
    `;
    
    form.parentNode.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.remove();
    }, 10000);
}

// Toast notification system
function showToast(message, type = 'success') {
    const toast = document.getElementById('successToast');
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = toast.querySelector('.toast-icon');
    
    if (type === 'success') {
        toastIcon.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M9 11L12 14L22 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M21 12V19C21 20.1 20.1 21 19 21H5C3.9 21 3 20.1 3 19V5C3 3.9 3.9 3 5 3H16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        `;
    } else {
        toastIcon.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        `;
    }
    toastMessage.textContent = message;
    
    toast.style.display = 'block';
    toast.setAttribute('aria-hidden', 'false');
    
    setTimeout(() => {
        closeToast();
    }, 5000);
}

function closeToast() {
    const toast = document.getElementById('successToast');
    toast.style.display = 'none';
    toast.setAttribute('aria-hidden', 'true');
}

// Modal functionality with enhanced forms
function openModal(type) {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    
    let content = '';
    
    switch(type) {
        case 'freeCourse':
            content = `
                <h2 id="modal-title">Start Your Free 7-Day Mini Course</h2>
                <form class="modal-form" onsubmit="handleModalSubmit(event, 'freeCourse')">
                    <div class="form-group">
                        <label for="modal-name">Full Name *</label>
                        <input type="text" id="modal-name" name="name" required>
                        <div class="error-message" id="modal-name-error"></div>
                    </div>
                    <div class="form-group">
                        <label for="modal-email">Email Address *</label>
                        <input type="email" id="modal-email" name="email" required>
                        <div class="error-message" id="modal-email-error"></div>
                    </div>
                    <div class="form-group">
                        <label for="modal-experience">Experience Level *</label>
                        <select id="modal-experience" name="experience" required>
                            <option value="">Please select...</option>
                            <option value="beginner">Complete Beginner</option>
                            <option value="some">Some Experience</option>
                            <option value="advanced">Advanced</option>
                        </select>
                        <div class="error-message" id="modal-experience-error"></div>
                    </div>
                    <button type="submit" class="btn-primary submit-btn">
                        <span class="btn-text">Start Free Course</span>
                        <span class="btn-spinner" style="display: none;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                                <path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2"/>
                            </svg>
                            Processing...
                        </span>
                    </button>
                </form>
            `;
            break;
        case 'demo':
            content = `
                <h2 id="modal-title">Book a Demo</h2>
                <p>Schedule a 30-minute demo to see our platform in action.</p>
                <form class="modal-form" onsubmit="handleModalSubmit(event, 'demo')">
                    <div class="form-group">
                        <label for="demo-name">Full Name *</label>
                        <input type="text" id="demo-name" name="name" required>
                        <div class="error-message" id="demo-name-error"></div>
                    </div>
                    <div class="form-group">
                        <label for="demo-email">Email Address *</label>
                        <input type="email" id="demo-email" name="email" required>
                        <div class="error-message" id="demo-email-error"></div>
                    </div>
                    <div class="form-group">
                        <label for="demo-company">Company Name</label>
                        <input type="text" id="demo-company" name="company">
                    </div>
                    <div class="form-group">
                        <label for="demo-time">Preferred Time *</label>
                        <select id="demo-time" name="time" required>
                            <option value="">Please select...</option>
                            <option value="morning">Morning (9-12 PM)</option>
                            <option value="afternoon">Afternoon (1-5 PM)</option>
                            <option value="evening">Evening (6-8 PM)</option>
                        </select>
                        <div class="error-message" id="demo-time-error"></div>
                    </div>
                    <button type="submit" class="btn-primary submit-btn">
                        <span class="btn-text">Book Demo</span>
                        <span class="btn-spinner" style="display: none;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                                <path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2"/>
                            </svg>
                            Processing...
                        </span>
                    </button>
                </form>
            `;
            break;
        case 'aiConsult':
            content = `
                <h2 id="modal-title">Talk with our AI Consultant</h2>
                <p>Get personalized guidance for your AI automation journey.</p>
                <form class="modal-form" onsubmit="handleModalSubmit(event, 'aiConsult')">
                    <div class="form-group">
                        <label for="consult-name">Full Name *</label>
                        <input type="text" id="consult-name" name="name" required>
                        <div class="error-message" id="consult-name-error"></div>
                    </div>
                    <div class="form-group">
                        <label for="consult-email">Email Address *</label>
                        <input type="email" id="consult-email" name="email" required>
                        <div class="error-message" id="consult-email-error"></div>
                    </div>
                    <div class="form-group">
                        <label for="consult-message">What AI challenges are you facing? *</label>
                        <textarea id="consult-message" name="message" rows="4" required></textarea>
                        <div class="error-message" id="consult-message-error"></div>
                    </div>
                    <button type="submit" class="btn-primary submit-btn">
                        <span class="btn-text">Connect with AI Consultant</span>
                        <span class="btn-spinner" style="display: none;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                                <path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2"/>
                            </svg>
                            Processing...
                        </span>
                    </button>
                </form>
            `;
            break;
        case 'consultation':
            content = `
                <h2 id="modal-title">Book Free Consultation</h2>
                <p>Let's discuss your AI automation goals and create a custom learning path.</p>
                <form class="modal-form" onsubmit="handleModalSubmit(event, 'consultation')">
                    <div class="form-group">
                        <label for="consultation-name">Full Name *</label>
                        <input type="text" id="consultation-name" name="name" required>
                        <div class="error-message" id="consultation-name-error"></div>
                    </div>
                    <div class="form-group">
                        <label for="consultation-email">Email Address *</label>
                        <input type="email" id="consultation-email" name="email" required>
                        <div class="error-message" id="consultation-email-error"></div>
                    </div>
                    <div class="form-group">
                        <label for="consultation-role">Company/Role</label>
                        <input type="text" id="consultation-role" name="role">
                    </div>
                    <div class="form-group">
                        <label for="consultation-goal">What's your main goal? *</label>
                        <select id="consultation-goal" name="goal" required>
                            <option value="">Please select...</option>
                            <option value="learn">Learn AI automation</option>
                            <option value="implement">Implement AI in business</option>
                            <option value="consulting">Start AI consulting</option>
                            <option value="team">Train my team</option>
                        </select>
                        <div class="error-message" id="consultation-goal-error"></div>
                    </div>
                    <button type="submit" class="btn-primary submit-btn">
                        <span class="btn-text">Book Consultation</span>
                        <span class="btn-spinner" style="display: none;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                                <path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2"/>
                            </svg>
                            Processing...
                        </span>
                    </button>
                </form>
            `;
            break;
        case 'login':
            content = `
                <div class="login-container">
                    <div class="login-header">
                        <h2 id="modal-title">Welcome Back</h2>
                        <p>Sign in to access your AI Academy dashboard</p>
                    </div>
                    <form class="login-form" onsubmit="handleModalSubmit(event, 'login')">
                        <div class="form-group">
                            <label for="login-email">Email Address</label>
                            <input type="email" id="login-email" name="email" required placeholder="Enter your email">
                            <div class="error-message" id="login-email-error"></div>
                        </div>
                        <div class="form-group">
                            <label for="login-password">Password</label>
                            <div class="password-input">
                                <input type="password" id="login-password" name="password" required placeholder="Enter your password">
                                <button type="button" class="password-toggle" onclick="togglePassword('login-password')">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="2"/>
                                        <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                                    </svg>
                                </button>
                            </div>
                            <div class="error-message" id="login-password-error"></div>
                        </div>
                        <div class="form-options">
                            <label class="checkbox-container">
                                <input type="checkbox" id="remember-me">
                                <span class="checkmark"></span>
                                Remember me
                            </label>
                            <a href="#" onclick="openModal('forgotPassword')" class="forgot-link">Forgot password?</a>
                        </div>
                        <button type="submit" class="btn-primary login-btn">
                            <span class="btn-text">Sign In</span>
                            <span class="btn-spinner" style="display: none;">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                                    <path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                Signing in...
                            </span>
                        </button>
                    </form>
                    <div class="login-divider">
                        <span>or continue with</span>
                    </div>
                    <div class="social-login">
                        <button type="button" class="social-btn google-btn" onclick="socialLogin('google')">
                            <svg width="20" height="20" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                            </svg>
                            Continue with Google
                        </button>
                        <button type="button" class="social-btn github-btn" onclick="socialLogin('github')">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                            </svg>
                            Continue with GitHub
                        </button>
                    </div>
                    <div class="signup-link">
                        Don't have an account? <a href="#" onclick="openModal('signup')">Sign up</a>
                    </div>
                </div>
            `;
            break;
    }
    
    modalBody.innerHTML = content;
    modal.style.display = 'block';
    modal.setAttribute('aria-hidden', 'false');
    
    // Focus first input for accessibility
    const firstInput = modalBody.querySelector('input, select, textarea');
    if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
    }
    
    // Setup validation for modal form
    setupModalFormValidation();
}

// Modal form validation
function setupModalFormValidation() {
    const modalForm = document.querySelector('.modal-form');
    if (!modalForm) return;

    const fields = modalForm.querySelectorAll('input[required], select[required], textarea[required], input[type="email"]');
    
    fields.forEach(field => {
        field.addEventListener('blur', () => validateModalField(field));
        field.addEventListener('input', () => {
            if (field.classList.contains('error')) {
                validateModalField(field);
            }
        });
    });
}

function validateModalField(field) {
    const value = field.value.trim();
    const fieldId = field.id;
    const errorElement = document.getElementById(`${fieldId}-error`);
    let isValid = true;
    let errorMessage = '';

    errorElement.classList.remove('show');
    field.classList.remove('error');

    if (field.hasAttribute('required') && !value) {
        errorMessage = `${field.labels[0].textContent.replace('*', '').trim()} is required`;
        isValid = false;
    } else if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            errorMessage = 'Please enter a valid email address';
            isValid = false;
        }
    }

    if (!isValid) {
        errorElement.textContent = errorMessage;
        errorElement.classList.add('show');
        field.classList.add('error');
    }

    return isValid;
}

// Modal form submission
async function handleModalSubmit(e, type) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('.submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnSpinner = submitBtn.querySelector('.btn-spinner');
    
    // Validate all fields
    const fields = form.querySelectorAll('input[required], select[required], textarea[required], input[type="email"], input[type="tel"]');
    let isFormValid = true;
    
    fields.forEach(field => {
        if (!validateModalField(field)) {
            isFormValid = false;
        }
    });
    
    if (!isFormValid) {
        return;
    }
    
    // Show loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnSpinner.style.display = 'inline';
    
    try {
        // Prepare form data
        let formData = {
            timestamp: new Date().toISOString(),
            source: `AI Academy Modal - ${type}`,
            formType: type
        };
        
        // Add form-specific data
        const allFields = form.querySelectorAll('input, select, textarea');
        allFields.forEach(field => {
            if (field.name && field.value) {
                formData[field.name] = field.value;
            }
        });
        
        console.log('Sending consultation data:', formData);
        
        // Send to n8n webhook
        const response = await fetch('https://royalahm123.app.n8n.cloud/webhook-test/3b136323-da33-4fb6-aef1-d0db9316c3f7', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            let message = '';
            switch(type) {
                case 'freeCourse':
                    message = 'Welcome! Check your email for course access.';
                    break;
                case 'demo':
                    message = 'Demo scheduled! You\'ll receive a calendar invite shortly.';
                    break;
                case 'aiConsult':
                    message = 'Request received! Our AI consultant will contact you within 24 hours.';
                    break;
                case 'consultation':
                    message = 'Consultation booked! We\'ll send you a meeting link soon.';
                    break;
                case 'login':
                    message = 'Welcome back! Redirecting to your dashboard...';
                    setTimeout(() => {
                        window.location.href = '#dashboard';
                    }, 2000);
                    break;
            }
            
            showToast(message, 'success');
            closeModal();
        } else {
            const errorText = await response.text();
            console.error('Webhook error:', errorText);
            throw new Error('Network response was not ok');
        }
        
    } catch (error) {
        console.error('Form submission error:', error);
        showToast('Something went wrong. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        btnSpinner.style.display = 'none';
    }
}

function closeModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
}

// Close modal when clicking outside or pressing Escape
window.addEventListener('click', (e) => {
    const modal = document.getElementById('modal');
    if (e.target === modal) {
        closeModal();
    }
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        closeToast();
    }
});

// Smooth scrolling function
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// AI Demo Chat
function sendDemoMessage() {
    const input = document.getElementById('demoInput');
    const messages = document.getElementById('chatMessages');
    const userMessage = input.value.trim();
    
    if (!userMessage) return;
    
    const userDiv = document.createElement('div');
    userDiv.className = 'message user-message';
    userDiv.innerHTML = `<span>${userMessage}</span>`;
    messages.appendChild(userDiv);
    
    input.value = '';
    
    setTimeout(() => {
        const aiDiv = document.createElement('div');
        aiDiv.className = 'message ai-message';
        
        const responses = [
            "AI automation can help streamline your workflows by connecting different tools and services. Would you like to learn about specific use cases?",
            "Our courses cover everything from basic automation to advanced AI agent development. The fundamentals course is a great starting point!",
            "Yes! We have hands-on labs where you'll build real AI agents. No coding experience required - we use visual, no-code approaches.",
            "AI consulting involves helping businesses identify automation opportunities and implement AI solutions. Our consulting mastery course covers client management, solution design, and project delivery."
        ];
        
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        aiDiv.innerHTML = `<span>${randomResponse}</span>`;
        messages.appendChild(aiDiv);
        
        messages.scrollTop = messages.scrollHeight;
    }, 1000);
    
    messages.scrollTop = messages.scrollHeight;
}

document.getElementById('demoInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendDemoMessage();
    }
});

// FAQ Accordion
document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', () => {
        const answer = question.nextElementSibling;
        const isActive = question.classList.contains('active');
        
        document.querySelectorAll('.faq-question').forEach(q => {
            q.classList.remove('active');
            q.nextElementSibling.classList.remove('active');
        });
        
        if (!isActive) {
            question.classList.add('active');
            answer.classList.add('active');
        }
    });
});

// Pricing Toggle
const pricingToggle = document.getElementById('pricingToggle');
const pricingData = {
    'Free': { monthly: 0, yearly: 0 },
    'Pro': { monthly: 97, yearly: 929 },
    'Agency': { monthly: 297, yearly: 2851 }
};

pricingToggle?.addEventListener('change', () => {
    const pricingCards = document.querySelectorAll('.pricing-card');
    const isYearly = pricingToggle.checked;
    
    pricingCards.forEach(card => {
        const planName = card.querySelector('h3').textContent;
        const priceElement = card.querySelector('.price');
        
        if (pricingData[planName]) {
            const price = isYearly ? pricingData[planName].yearly : pricingData[planName].monthly;
            const period = isYearly ? '/year' : '/month';
            
            if (price === 0) {
                priceElement.innerHTML = `$0<span>/month</span>`;
            } else {
                priceElement.innerHTML = `$${price}<span>${period}</span>`;
            }
        }
    });
});

// Testimonials Carousel
let currentTestimonial = 0;
const testimonials = document.querySelectorAll('.testimonial-card');

function showTestimonial(index) {
    testimonials.forEach(card => card.classList.remove('active'));
    testimonials[index]?.classList.add('active');
}

function nextTestimonial() {
    currentTestimonial = (currentTestimonial + 1) % testimonials.length;
    showTestimonial(currentTestimonial);
}

if (testimonials.length > 1) {
    setInterval(nextTestimonial, 5000);
}

// Newsletter form handling
document.querySelector('.newsletter-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Thank you for subscribing to our newsletter!', 'success');
    e.target.reset();
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Active navigation link highlighting
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Course card hover effects
document.querySelectorAll('.course-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
});

// Password toggle functionality
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    
    if (input.type === 'password') {
        input.type = 'text';
        button.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="currentColor" stroke-width="2"/>
                <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" stroke-width="2"/>
            </svg>
        `;
    } else {
        input.type = 'password';
        button.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="2"/>
                <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
            </svg>
        `;
    }
}

// Social login functionality
function socialLogin(provider) {
    showToast(`Redirecting to ${provider.charAt(0).toUpperCase() + provider.slice(1)}...`, 'success');
    // Simulate social login redirect
    setTimeout(() => {
        closeModal();
    }, 1500);
}

// Initialize everything on DOM load
document.addEventListener('DOMContentLoaded', () => {
    captureUTMParams();
    setupFormValidation();
    
    // Setup main contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Observe elements for animation
    const animateElements = document.querySelectorAll('.benefit-card, .course-card, .pricing-card');
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});