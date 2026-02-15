import { db, auth } from './firebase.js';
import {
    collection,
    addDoc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp,
    updateDoc,
    doc
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";

const complaintsTable = document.getElementById('complaintsTableBody');
const complaintForm = document.getElementById('complaintForm');

// Listen for complaints
const q = query(collection(db, "complaints"), orderBy("createdAt", "desc"));

onSnapshot(q, (snapshot) => {
    complaintsTable.innerHTML = '';

    if (snapshot.empty) {
        complaintsTable.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No complaints found.</td></tr>';
        return;
    }

    snapshot.forEach(docSnap => {
        const data = docSnap.data();
        const id = docSnap.id;
        renderComplaint(id, data);
    });
});

function renderComplaint(id, data) {
    const isOwner = auth.currentUser && auth.currentUser.uid === data.userId;
    // For hackathon: Anyone can update status to simulate "Admin" role, or just owner if we strict.
    // Let's allow anyone to update status for demo purposes, or maybe just the owner can 'edit'.
    // User requirement: "Admin can update status". Since we don't have explicit roles, I'll allow toggle if I can.

    let urgencyClass = 'bg-secondary';
    if (data.urgency === 'High') urgencyClass = 'bg-danger';
    else if (data.urgency === 'Medium') urgencyClass = 'bg-warning text-dark';
    else urgencyClass = 'bg-success';

    let statusClass = 'bg-secondary';
    if (data.status === 'Resolved') statusClass = 'bg-success';
    else if (data.status === 'In Progress') statusClass = 'bg-warning text-dark';

    const row = document.createElement('tr');
    row.innerHTML = `
        <td><span class="fw-bold">${data.category}</span></td>
        <td>${data.description}</td>
        <td><span class="badge ${urgencyClass}">${data.urgency}</span></td>
        <td><span class="badge ${statusClass}">${data.status}</span></td>
        <td>
            <div class="dropdown">
                <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                    Update Status
                </button>
                <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="#" onclick="updateStatus('${id}', 'Submitted')">Submitted</a></li>
                    <li><a class="dropdown-item" href="#" onclick="updateStatus('${id}', 'In Progress')">In Progress</a></li>
                    <li><a class="dropdown-item" href="#" onclick="updateStatus('${id}', 'Resolved')">Resolved</a></li>
                </ul>
            </div>
        </td>
    `;
    complaintsTable.appendChild(row);
}

// Submit Complaint
complaintForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const category = document.getElementById('compCategory').value;
    const description = document.getElementById('compDesc').value;
    const urgency = document.getElementById('compUrgency').value;
    const submitBtn = complaintForm.querySelector('button[type="submit"]');

    if (!auth.currentUser) {
        alert("You must be logged in.");
        return;
    }

    try {
        submitBtn.disabled = true;
        await addDoc(collection(db, "complaints"), {
            userId: auth.currentUser.uid,
            category,
            description,
            urgency,
            status: "Submitted",
            createdAt: serverTimestamp()
        });

        // Close modal
        const modalEl = document.getElementById('complaintModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();
        complaintForm.reset();
        alert("Complaint submitted!");

    } catch (error) {
        console.error("Error submitting complaint:", error);
    } finally {
        submitBtn.disabled = false;
    }
});

// Expose update status
window.updateStatus = async (id, newStatus) => {
    try {
        const itemRef = doc(db, "complaints", id);
        await updateDoc(itemRef, {
            status: newStatus
        });
    } catch (e) {
        console.error("Error updating status:", e);
        alert("Failed to update status.");
    }
}
