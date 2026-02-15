import { db, auth } from './firebase.js';
import {
    collection,
    addDoc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";

const volunteersTable = document.getElementById('volunteersTableBody');
const volunteerForm = document.getElementById('volunteerForm');

// Listen for volunteers
const q = query(collection(db, "volunteers"), orderBy("createdAt", "desc"));

onSnapshot(q, (snapshot) => {
    volunteersTable.innerHTML = '';

    if (snapshot.empty) {
        volunteersTable.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No volunteers registered yet.</td></tr>';
        return;
    }

    snapshot.forEach(docSnap => {
        const data = docSnap.data();
        const id = docSnap.id;
        renderVolunteer(id, data);
    });
});

function renderVolunteer(id, data) {
    const isOwner = auth.currentUser && auth.currentUser.uid === data.userId;
    // Admin or Owner deletion logic
    const deleteBtn = isOwner ?
        `<button class="btn btn-sm btn-outline-danger" onclick="deleteVolunteer('${id}')">Remove</button>` :
        `<span class="text-muted small">View Only</span>`;

    const row = document.createElement('tr');
    row.innerHTML = `
        <td><span class="fw-bold">${data.name}</span></td>
        <td>${data.event}</td>
        <td><span class="badge bg-info text-dark">${data.availability}</span></td>
        <td>${data.createdAt ? data.createdAt.toDate().toLocaleDateString() : 'Just now'}</td>
        <td>${deleteBtn}</td>
    `;
    volunteersTable.appendChild(row);
}

// Register Volunteer
volunteerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('volName').value;
    const event = document.getElementById('volEvent').value;
    const availability = document.getElementById('volAvailability').value;
    const submitBtn = volunteerForm.querySelector('button[type="submit"]');

    if (!auth.currentUser) {
        alert("You must be logged in.");
        return;
    }

    try {
        submitBtn.disabled = true;
        await addDoc(collection(db, "volunteers"), {
            userId: auth.currentUser.uid,
            name,
            event,
            availability,
            createdAt: serverTimestamp()
        });

        // Close modal
        const modalEl = document.getElementById('volunteerModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();
        volunteerForm.reset();
        alert("Registered successfully!");

    } catch (error) {
        console.error("Error registering volunteer:", error);
    } finally {
        submitBtn.disabled = false;
    }
});

window.deleteVolunteer = async (id) => {
    if (!confirm("Remove this volunteer?")) return;
    try {
        await deleteDoc(doc(db, "volunteers", id));
    } catch (e) {
        console.error("Error deleting volunteer:", e);
        alert("Failed to remove volunteer.");
    }
}
