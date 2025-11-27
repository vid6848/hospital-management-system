const API_URL = 'http://localhost:3000/api';

// Role switching
const roleButtons = document.querySelectorAll('.role-btn');
const loginForms = document.querySelectorAll('.login-form');

roleButtons.forEach(button => {
    button.addEventListener('click', () => {
        const role = button.dataset.role;
        
        // Update active button
        roleButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Show corresponding form
        loginForms.forEach(form => form.classList.remove('active'));
        document.getElementById(`${role}LoginForm`).classList.add('active');
        
        // Clear error message
        hideError();
    });
});

// Doctor Login
document.getElementById('doctorLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const doctorId = document.getElementById('doctorId').value;
    const password = document.getElementById('doctorPassword').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/login/doctor`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ doctorId, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            window.location.href = 'pages/doctor-dashboard.html';
        } else {
            showError(data.message);
        }
    } catch (error) {
        showError('Connection error. Please make sure the server is running.');
    }
});

// Patient Login
document.getElementById('patientLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const patientId = document.getElementById('patientId').value;
    const password = document.getElementById('patientPassword').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/login/patient`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ patientId, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            window.location.href = 'pages/patient-dashboard.html';
        } else {
            showError(data.message);
        }
    } catch (error) {
        showError('Connection error. Please make sure the server is running.');
    }
});

// Reception Login
document.getElementById('receptionLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const receptionId = document.getElementById('receptionId').value;
    const password = document.getElementById('receptionPassword').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/login/reception`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ receptionId, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            window.location.href = 'pages/reception-dashboard.html';
        } else {
            showError(data.message);
        }
    } catch (error) {
        showError('Connection error. Please make sure the server is running.');
    }
});

function showError(message) {
    const errorElement = document.getElementById('errorMessage');
    errorElement.textContent = message;
    errorElement.classList.add('show');
}

function hideError() {
    const errorElement = document.getElementById('errorMessage');
    errorElement.classList.remove('show');
}