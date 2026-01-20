document.addEventListener('DOMContentLoaded', () => {
    const registrationForm = document.getElementById('registrationForm');
    const registrationsList = document.getElementById('registrationsList');
    const submitButton = document.getElementById('submitButton');
    const cancelEditButton = document.getElementById('cancelEditButton');
    const editIdInput = document.getElementById('editId');
    
    // The API is now served from the same origin by Vercel
    const apiUrl = '/api/registrations';

    // --- State Management ---
    const isEditMode = () => editIdInput.value !== '';

    const resetForm = () => {
        registrationForm.reset();
        editIdInput.value = '';
        submitButton.textContent = 'Register';
        cancelEditButton.style.display = 'none';
    };

    // --- API Calls ---
    const fetchAndDisplayRegistrations = async () => {
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) throw new Error('Network response was not ok');
            const registrations = await response.json();
            
            registrationsList.innerHTML = '';

            if (registrations.length === 0) {
                registrationsList.innerHTML = '<p>No registrations yet.</p>';
                return;
            }

            registrations.forEach(reg => {
                const item = document.createElement('div');
                item.className = 'registration-item';
                item.innerHTML = `
                    <p><strong>Name:</strong> ${reg.studentName}</p>
                    <p><strong>Father's Name:</strong> ${reg.fatherName}</p>
                    <p><strong>Email:</strong> ${reg.email}</p>
                    <p><strong>Age:</strong> ${reg.age}</p>
                    <p><strong>Class:</strong> ${reg.class}</p>
                    <div class="registration-item-actions">
                        <button class="edit-btn">Edit</button>
                        <button class="delete-btn">Delete</button>
                    </div>
                `;

                // Add event listeners for edit and delete buttons
                item.querySelector('.edit-btn').addEventListener('click', () => handleEdit(reg));
                item.querySelector('.delete-btn').addEventListener('click', () => handleDelete(reg.id));

                registrationsList.appendChild(item);
            });
        } catch (error) {
            console.error('Error fetching registrations:', error);
            registrationsList.innerHTML = '<p>Error loading registrations.</p>';
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this registration?')) {
            return;
        }

        try {
            const response = await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
            if (!response.ok) throw new Error('Failed to delete registration.');
            
            alert('Registration deleted!');
            fetchAndDisplayRegistrations();
        } catch (error) {
            console.error('Error deleting:', error);
            alert(error.message);
        }
    };

    const handleEdit = (registration) => {
        // Populate form
        document.getElementById('studentName').value = registration.studentName;
        document.getElementById('fatherName').value = registration.fatherName;
        document.getElementById('email').value = registration.email;
        document.getElementById('age').value = registration.age;
        document.getElementById('class').value = registration.class;

        // Enter edit mode
        editIdInput.value = registration.id;
        submitButton.textContent = 'Save Changes';
        cancelEditButton.style.display = 'inline-block';
        window.scrollTo(0, 0); // Scroll to top to see the form
    };


    // --- Event Listeners ---
    registrationForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const formData = {
            studentName: document.getElementById('studentName').value,
            fatherName: document.getElementById('fatherName').value,
            email: document.getElementById('email').value,
            age: document.getElementById('age').value,
            class: document.getElementById('class').value,
        };

        const url = isEditMode() ? `${apiUrl}/${editIdInput.value}` : apiUrl;
        const method = isEditMode() ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Request failed');
            }
            
            const result = await response.json();
            alert(result.message);
            
            resetForm();
            fetchAndDisplayRegistrations();

        } catch (error) {
            console.error('Error submitting form:', error);
            alert(`Operation failed: ${error.message}`);
        }
    });

    cancelEditButton.addEventListener('click', resetForm);

    // --- Initial Load ---
    fetchAndDisplayRegistrations();
});
