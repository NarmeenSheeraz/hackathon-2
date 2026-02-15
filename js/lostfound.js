import { db, auth } from './firebase.js';
import {
    collection,
    addDoc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp,
    updateDoc,
    doc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";

const itemsGrid = document.getElementById('itemsGrid');
const addItemForm = document.getElementById('addItemForm');
const searchInput = document.getElementById('searchInput');

// Real-time listener for items
const q = query(collection(db, "lost_found_items"), orderBy("createdAt", "desc"));

onSnapshot(q, (snapshot) => {
    itemsGrid.innerHTML = '';

    if (snapshot.empty) {
        itemsGrid.innerHTML = '<div class="col-12 text-center text-muted py-5">No items reported yet.</div>';
        return;
    }

    snapshot.forEach(docSnap => {
        const data = docSnap.data();
        const id = docSnap.id;
        renderItem(id, data);
    });
});

function renderItem(id, data) {
    const isOwner = auth.currentUser && auth.currentUser.uid === data.userId;

    let statusBadge = '';
    if (data.status === 'Found') statusBadge = '<span class="badge badge-resolved"><i class="fas fa-check-circle me-1"></i> Found</span>';
    else statusBadge = '<span class="badge badge-pending"><i class="fas fa-search me-1"></i> Looking</span>';

    // Different icon based on category
    let iconClass = 'fa-box';
    if (data.category === 'Electronics') iconClass = 'fa-mobile-alt';
    if (data.category === 'Clothing') iconClass = 'fa-tshirt';
    if (data.category === 'Documents') iconClass = 'fa-file-alt';
    if (data.category === 'Keys') iconClass = 'fa-key';

    const col = document.createElement('div');
    col.className = 'col-md-6 mb-3 item-card-wrapper'; // Bootstrap grid col for list
    // Use card style from dashboard's "Recent Activity" list style for consistency
    col.innerHTML = `
        <div class="card h-100 border-0 shadow-sm" style="border-radius: 12px;">
            <div class="card-body d-flex align-items-center">
                <div class="activity-icon-box bg-icon-green me-3">
                    <i class="fas ${iconClass} text-success"></i>
                </div>
                <div class="flex-grow-1">
                    <h6 class="mb-1 fw-bold text-dark item-title">${data.title} <small class="text-secondary fw-normal">(${data.category})</small></h6>
                    <p class="mb-1 text-muted small item-desc text-truncate" style="max-width: 200px;">${data.description}</p>
                    <div class="d-flex align-items-center gap-2">
                        ${statusBadge}
                        <small class="text-muted" style="font-size: 0.75rem;">${data.createdAt ? data.createdAt.toDate().toLocaleDateString() : 'Just now'}</small>
                    </div>
                </div>
                ${isOwner ? `
                <div class="dropdown">
                    <button class="btn btn-sm btn-light rounded-circle" data-bs-toggle="dropdown"><i class="fas fa-ellipsis-v text-muted"></i></button>
                    <ul class="dropdown-menu dropdown-menu-end border-0 shadow-sm">
                        <li><a class="dropdown-item small" href="#" onclick="markFound('${id}')">Mark Found</a></li>
                        <li><a class="dropdown-item small text-danger" href="#" onclick="deleteItem('${id}')">Delete</a></li>
                    </ul>
                </div>
                ` : ''}
            </div>
        </div>
    `;
    itemsGrid.appendChild(col);
}

// Add New Item
addItemForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Safety check for user
    if (!auth.currentUser) {
        alert("You must be logged in to post.");
        return;
    }

    // Get values from new form structure
    const title = document.getElementById('itemTitle').value;
    const category = document.getElementById('itemCategory').value; // New
    const location = document.getElementById('itemLocation').value; // New
    const description = document.getElementById('itemDesc').value;
    const status = "Pending"; // Default

    // Get radio button value
    const urgencyEls = document.getElementsByName('urgency');
    let urgency = 'Low';
    for (let radio of urgencyEls) {
        if (radio.checked) {
            urgency = radio.value;
            break;
        }
    }

    const submitBtn = addItemForm.querySelector('button[type="submit"]');

    try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';

        await addDoc(collection(db, "lost_found_items"), {
            title,
            category,
            location,
            description,
            urgency,
            imageURL: "", // Optional/Empty for now
            status,
            userId: auth.currentUser.uid,
            createdAt: serverTimestamp()
        });

        addItemForm.reset();
        alert("Report submitted successfully!");

    } catch (error) {
        console.error("Error adding document: ", error);
        alert("Error posting item.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane me-2"></i> Submit Report';
    }
});

// Expose functions to window for onclick handlers
window.markFound = async (id) => {
    if (!confirm("Mark this item as Found?")) return;
    try {
        const itemRef = doc(db, "lost_found_items", id);
        await updateDoc(itemRef, {
            status: "Found"
        });
    } catch (e) {
        console.error("Error updating status:", e);
        alert("Failed to update status.");
    }
};

window.deleteItem = async (id) => {
    if (!confirm("Are you sure you want to delete this report?")) return;
    try {
        await deleteDoc(doc(db, "lost_found_items", id));
    } catch (e) {
        console.error("Error deleting item:", e);
        alert("Failed to delete item.");
    }
};

// Search Functionality
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.item-card-wrapper');

        cards.forEach(card => {
            const title = card.querySelector('.item-title').textContent.toLowerCase();
            const desc = card.querySelector('.item-desc').textContent.toLowerCase();

            if (title.includes(term) || desc.includes(term)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
}
