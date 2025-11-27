const API_URL = 'http://localhost:3000/api';

// Check authentication
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (!token || !user || user.role !== 'reception') {
    window.location.href = '../index.html';
}

// Set user info
document.getElementById('receptionName').textContent = user.name;
document.getElementById('welcomeMessage').textContent = `Welcome, ${user.name}`;

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '../index.html';
}

// Fetch reception profile
async function fetchReceptionProfile() {
    try {
        const response = await fetch(`${API_URL}/reception/profile/${user.id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const reception = await response.json();
            document.getElementById('receptionDetails').textContent = 
                `Shift: ${reception.Shift} | Phone: ${reception.Phone}`;
        }
    } catch (error) {
        console.error('Error fetching reception profile:', error);
    }
}

// Fetch all patients
async function fetchPatients() {
    try {
        const response = await fetch(`${API_URL}/reception/patients`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const patients = await response.json();
            document.getElementById('totalPatients').textContent = patients.length;
            
            const tbody = document.getElementById('patientsBody');
            tbody.innerHTML = '';
            
            patients.forEach(patient => {
                const row = `
                    <tr>
                        <td>${patient.PatientID}</td>
                        <td>${patient.Name}</td>
                        <td>${patient.Age}</td>
                        <td>${patient.Gender}</td>
                        <td>${patient.RoomType || 'N/A'}</td>
                        <td><span class="badge badge-${patient.RoomStatus === 'Available' ? 'success' : 'warning'}">${patient.RoomStatus || 'N/A'}</span></td>
                        <td><button class="btn-delete" onclick="deletePatient(${patient.PatientID})">🗑️ Delete</button></td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
            
            document.getElementById('patientsLoading').style.display = 'none';
            document.getElementById('patientsTable').style.display = 'block';
        }
    } catch (error) {
        console.error('Error fetching patients:', error);
        document.getElementById('patientsLoading').textContent = 'Error loading patients';
    }
}

// Fetch handled patients
async function fetchHandledPatients() {
    try {
        const response = await fetch(`${API_URL}/reception/handled-patients/${user.id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const patients = await response.json();
            document.getElementById('handledPatients').textContent = patients.length;
        }
    } catch (error) {
        console.error('Error fetching handled patients:', error);
    }
}

// Fetch rooms
async function fetchRooms() {
    try {
        const response = await fetch(`${API_URL}/reception/rooms`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const rooms = await response.json();
            const availableCount = rooms.filter(room => room.Status === 'Available').length;
            document.getElementById('availableRooms').textContent = availableCount;
            
            const tbody = document.getElementById('roomsBody');
            tbody.innerHTML = '';
            
            rooms.forEach(room => {
                const row = `
                    <tr>
                        <td>${room.RoomID}</td>
                        <td>${room.Type}</td>
                        <td>${room.Capacity}</td>
                        <td><span class="badge badge-${room.Status === 'Available' ? 'success' : 'warning'}">${room.Status}</span></td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
            
            document.getElementById('roomsLoading').style.display = 'none';
            document.getElementById('roomsTable').style.display = 'block';
        }
    } catch (error) {
        console.error('Error fetching rooms:', error);
        document.getElementById('roomsLoading').textContent = 'Error loading rooms';
    }
}

// Fetch doctors
async function fetchDoctors() {
    try {
        const response = await fetch(`${API_URL}/reception/doctors`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const doctors = await response.json();
            document.getElementById('totalDoctors').textContent = doctors.length;
            
            const tbody = document.getElementById('doctorsBody');
            tbody.innerHTML = '';
            
            doctors.forEach(doctor => {
                const row = `
                    <tr>
                        <td>${doctor.DoctorID}</td>
                        <td>${doctor.Name}</td>
                        <td><span class="badge badge-info">${doctor.Specialization}</span></td>
                        <td>${doctor.DeptName || 'N/A'}</td>
                        <td>${doctor.Phone}</td>
                        <td><button class="btn-delete" onclick="deleteDoctor(${doctor.DoctorID})">🗑️ Delete</button></td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
            
            document.getElementById('doctorsLoading').style.display = 'none';
            document.getElementById('doctorsTable').style.display = 'block';
        }
    } catch (error) {
        console.error('Error fetching doctors:', error);
        document.getElementById('doctorsLoading').textContent = 'Error loading doctors';
    }
}

// Initialize dashboard
fetchReceptionProfile();
fetchPatients();
fetchHandledPatients();
fetchRooms();
fetchDoctors();
fetchRestockAlerts();

// Fetch restock alerts
async function fetchRestockAlerts() {
    try {
        const response = await fetch(`${API_URL}/reception/restock-alerts`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const alerts = await response.json();
            
            const tbody = document.getElementById('alertsBody');
            tbody.innerHTML = '';
            
            alerts.forEach(alert => {
                const isLow = alert.Threshold < 20;
                const row = `
                    <tr>
                        <td>${alert.AlertID}</td>
                        <td>${alert.Item}</td>
                        <td><span class="badge badge-${isLow ? 'danger' : 'warning'}">${alert.Threshold}</span></td>
                        <td>${new Date(alert.Date).toLocaleDateString()}</td>
                        <td>${alert.EquipName || 'N/A'}</td>
                        <td><span class="badge badge-${isLow ? 'danger' : 'info'}">${isLow ? 'Critical' : 'Low Stock'}</span></td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
            
            document.getElementById('alertsLoading').style.display = 'none';
            document.getElementById('alertsTable').style.display = 'block';
        }
    } catch (error) {
        console.error('Error fetching restock alerts:', error);
        document.getElementById('alertsLoading').textContent = 'Error loading alerts';
    }
}

// Modal functions for Patient
function openAddPatientModal() {
    document.getElementById('addPatientModal').classList.add('show');
}

function closeAddPatientModal() {
    document.getElementById('addPatientModal').classList.remove('show');
    document.querySelector('#addPatientModal form').reset();
}

async function submitAddPatient(event) {
    event.preventDefault();
    
    const patientData = {
        name: document.getElementById('patientName').value,
        age: parseInt(document.getElementById('patientAge').value),
        gender: document.getElementById('patientGender').value,
        roomId: parseInt(document.getElementById('patientRoom').value),
        password: document.getElementById('patientPassword').value
    };
    
    try {
        const response = await fetch(`${API_URL}/reception/add-patient`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(patientData)
        });
        
        if (response.ok) {
            alert('Patient added successfully!');
            closeAddPatientModal();
            fetchPatients(); // Refresh patient list
        } else {
            const error = await response.json();
            alert('Error: ' + error.message);
        }
    } catch (error) {
        console.error('Error adding patient:', error);
        alert('Failed to add patient. Please try again.');
    }
}

// Modal functions for Doctor
function openAddDoctorModal() {
    document.getElementById('addDoctorModal').classList.add('show');
}

function closeAddDoctorModal() {
    document.getElementById('addDoctorModal').classList.remove('show');
    document.querySelector('#addDoctorModal form').reset();
}

async function submitAddDoctor(event) {
    event.preventDefault();
    
    const doctorData = {
        name: document.getElementById('doctorName').value,
        specialization: document.getElementById('doctorSpecialization').value,
        phone: document.getElementById('doctorPhone').value,
        deptId: parseInt(document.getElementById('doctorDept').value),
        password: document.getElementById('doctorPassword').value
    };
    
    try {
        const response = await fetch(`${API_URL}/reception/add-doctor`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(doctorData)
        });
        
        if (response.ok) {
            alert('Doctor added successfully!');
            closeAddDoctorModal();
            fetchDoctors(); // Refresh doctor list
        } else {
            const error = await response.json();
            alert('Error: ' + error.message);
        }
    } catch (error) {
        console.error('Error adding doctor:', error);
        alert('Failed to add doctor. Please try again.');
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const patientModal = document.getElementById('addPatientModal');
    const doctorModal = document.getElementById('addDoctorModal');
    
    if (event.target === patientModal) {
        closeAddPatientModal();
    }
    if (event.target === doctorModal) {
        closeAddDoctorModal();
    }
}

// Delete patient function
async function deletePatient(patientId) {
    if (!confirm('Are you sure you want to delete this patient? This will delete all associated records.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/reception/delete-patient/${patientId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            alert('Patient deleted successfully!');
            fetchPatients(); // Refresh patient list
        } else {
            const error = await response.json();
            alert('Error: ' + error.message);
        }
    } catch (error) {
        console.error('Error deleting patient:', error);
        alert('Failed to delete patient. Please try again.');
    }
}

// Delete doctor function
async function deleteDoctor(doctorId) {
    if (!confirm('Are you sure you want to delete this doctor? This will delete all associated records.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/reception/delete-doctor/${doctorId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            alert('Doctor deleted successfully!');
            fetchDoctors(); // Refresh doctor list
        } else {
            const error = await response.json();
            alert('Error: ' + error.message);
        }
    } catch (error) {
        console.error('Error deleting doctor:', error);
        alert('Failed to delete doctor. Please try again.');
    }
}