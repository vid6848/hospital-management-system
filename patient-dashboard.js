const API_URL = 'http://localhost:3000/api';

// Check authentication
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (!token || !user || user.role !== 'patient') {
    window.location.href = '../index.html';
}

// Set user info
document.getElementById('patientName').textContent = user.name;
document.getElementById('welcomeMessage').textContent = `Welcome, ${user.name}`;

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '../index.html';
}

// Fetch patient profile
async function fetchPatientProfile() {
    try {
        const response = await fetch(`${API_URL}/patient/profile/${user.id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const patient = await response.json();
            document.getElementById('patientDetails').textContent = 
                `Age: ${patient.Age} | Gender: ${patient.Gender} | Room: ${patient.RoomType || 'N/A'}`;
            
            // Update room stat card
            document.getElementById('roomNumber').textContent = patient.RoomID || '-';
            
            // Show room details
            if (patient.RoomID) {
                document.getElementById('roomId').textContent = patient.RoomID;
                document.getElementById('roomType').textContent = patient.RoomType || 'N/A';
                document.getElementById('roomCapacity').textContent = patient.Capacity || 'N/A';
                
                const statusBadge = document.getElementById('roomStatus');
                statusBadge.textContent = patient.RoomStatus || 'N/A';
                statusBadge.className = `badge badge-${patient.RoomStatus === 'Available' ? 'success' : 'warning'}`;
                
                document.getElementById('roomLoading').style.display = 'none';
                document.getElementById('roomInfo').style.display = 'grid';
            }
        }
    } catch (error) {
        console.error('Error fetching patient profile:', error);
    }
}

// Fetch billing information
async function fetchBilling() {
    try {
        const response = await fetch(`${API_URL}/patient/billing/${user.id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const bills = await response.json();
            document.getElementById('totalBills').textContent = bills.length;
            
            const tbody = document.getElementById('billingBody');
            tbody.innerHTML = '';
            
            bills.forEach(bill => {
                const row = `
                    <tr>
                        <td>${bill.BillID}</td>
                        <td>₹${bill.Amount.toFixed(2)}</td>
                        <td>${new Date(bill.Date).toLocaleDateString()}</td>
                        <td><span class="badge badge-${bill.Status === 'Paid' ? 'success' : 'danger'}">${bill.Status}</span></td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
            
            document.getElementById('billingLoading').style.display = 'none';
            document.getElementById('billingTable').style.display = 'block';
        }
    } catch (error) {
        console.error('Error fetching billing:', error);
        document.getElementById('billingLoading').textContent = 'Error loading billing information';
    }
}

// Fetch lab tests
async function fetchTests() {
    try {
        const response = await fetch(`${API_URL}/patient/tests/${user.id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const tests = await response.json();
            document.getElementById('totalTests').textContent = tests.length;
            
            const tbody = document.getElementById('testsBody');
            tbody.innerHTML = '';
            
            tests.forEach(test => {
                const row = `
                    <tr>
                        <td>${test.TestID}</td>
                        <td>${test.Name}</td>
                        <td><span class="badge badge-${test.Result === 'Normal' ? 'success' : 'warning'}">${test.Result}</span></td>
                        <td>${new Date(test.Date).toLocaleDateString()}</td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
            
            document.getElementById('testsLoading').style.display = 'none';
            document.getElementById('testsTable').style.display = 'block';
        }
    } catch (error) {
        console.error('Error fetching tests:', error);
        document.getElementById('testsLoading').textContent = 'Error loading test results';
    }
}

// Fetch doctors
async function fetchDoctors() {
    try {
        const response = await fetch(`${API_URL}/patient/doctors/${user.id}`, {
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
fetchPatientProfile();
fetchBilling();
fetchTests();
fetchDoctors();