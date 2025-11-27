const API_URL = 'http://localhost:3000/api';

// Check authentication
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (!token || !user || user.role !== 'doctor') {
    window.location.href = '../index.html';
}

// Set user info
document.getElementById('doctorName').textContent = user.name;
document.getElementById('welcomeMessage').textContent = `Welcome, ${user.name}`;

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '../index.html';
}

// Fetch doctor profile
async function fetchDoctorProfile() {
    try {
        const response = await fetch(`${API_URL}/doctor/profile/${user.id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const doctor = await response.json();
            document.getElementById('doctorDetails').textContent = 
                `Specialization: ${doctor.Specialization} | Department: ${doctor.DeptName || 'N/A'} | Location: ${doctor.Location || 'N/A'}`;
        }
    } catch (error) {
        console.error('Error fetching doctor profile:', error);
    }
}

// Fetch patients
async function fetchPatients() {
    try {
        const response = await fetch(`${API_URL}/doctor/patients/${user.id}`, {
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

// Fetch equipment
async function fetchEquipment() {
    try {
        const response = await fetch(`${API_URL}/doctor/equipment/${user.id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const equipment = await response.json();
            document.getElementById('totalEquipment').textContent = equipment.length;
            
            const tbody = document.getElementById('equipmentBody');
            tbody.innerHTML = '';
            
            equipment.forEach(item => {
                const row = `
                    <tr>
                        <td>${item.EquipID}</td>
                        <td>${item.Name}</td>
                        <td>${item.DeptName || 'N/A'}</td>
                        <td>${new Date(item.PurchaseDate).toLocaleDateString()}</td>
                        <td><span class="badge badge-${item.Eq_Condition === 'Excellent' ? 'success' : item.Eq_Condition === 'Good' ? 'info' : 'warning'}">${item.Eq_Condition}</span></td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
            
            document.getElementById('equipmentLoading').style.display = 'none';
            document.getElementById('equipmentTable').style.display = 'block';
        }
    } catch (error) {
        console.error('Error fetching equipment:', error);
        document.getElementById('equipmentLoading').textContent = 'Error loading equipment';
    }
}

// Fetch staff
async function fetchStaff() {
    try {
        const response = await fetch(`${API_URL}/doctor/staff/${user.id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const staff = await response.json();
            document.getElementById('totalStaff').textContent = staff.length;
            
            const tbody = document.getElementById('staffBody');
            tbody.innerHTML = '';
            
            staff.forEach(member => {
                const row = `
                    <tr>
                        <td>${member.StaffID}</td>
                        <td>${member.Name}</td>
                        <td><span class="badge badge-info">${member.Role}</span></td>
                        <td>${member.Contact}</td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
            
            document.getElementById('staffLoading').style.display = 'none';
            document.getElementById('staffTable').style.display = 'block';
        }
    } catch (error) {
        console.error('Error fetching staff:', error);
        document.getElementById('staffLoading').textContent = 'Error loading staff';
    }
}

// Initialize dashboard
fetchDoctorProfile();
fetchPatients();
fetchEquipment();
fetchStaff();

// Modal functions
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
        password: document.getElementById('patientPassword').value,
        doctorId: user.id
    };
    
    try {
        const response = await fetch(`${API_URL}/doctor/add-patient`, {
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

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('addPatientModal');
    if (event.target === modal) {
        closeAddPatientModal();
    }
}

// Delete patient function
async function deletePatient(patientId) {
    if (!confirm('Are you sure you want to delete this patient? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/doctor/delete-patient/${patientId}`, {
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