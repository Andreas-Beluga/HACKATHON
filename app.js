document.addEventListener('DOMContentLoaded', () => {
    const API_BASE_URL = 'http://hackathon.tecnologia.ws/api';
    const loader = document.getElementById('loader');
    const itemsGrid = document.getElementById('items-grid');
    const noItemsMessage = document.getElementById('no-items-message');
    const addItemModal = document.getElementById('addItemModal');
    const openAddItemModalBtn = document.getElementById('openAddItemModal');
    const addItemForm = document.getElementById('addItemForm');
    const imagePreview = document.getElementById('imagePreview');
    const photoInput = document.getElementById('photo');
    const itemDetailModal = document.getElementById('itemDetailModal');
    const detailName = document.getElementById('detail-name');
    const detailPhoto = document.getElementById('detail-photo');
    const detailDescription = document.getElementById('detail-description');
    const detailStatus = document.getElementById('detail-status');
    const detailDate = document.getElementById('detail-date');
    const markFoundBtn = document.getElementById('mark-found-btn');
    const toast = document.getElementById('toast-notification');
    const toastMessage = document.getElementById('toast-message');
    const openMapBtn = document.getElementById('openMapBtn');
    const closeMapBtn = document.getElementById('closeMapBtn');
    const mapPopup = document.getElementById('mapPopup');
    const searchInput = document.getElementById('searchInput');

    let allItems = [];

    async function fetchItems() {
        loader.classList.remove('hidden');
        try {
            const res = await fetch(`${API_BASE_URL}/items`);
            allItems = await res.json();
            renderItems(allItems);
        } catch (e) {
            showToast('Erro ao buscar itens', true);
        } finally {
            loader.classList.add('hidden');
        }
    }

    async function fetchItemDetails(id) {
        try {
            const res = await fetch(`${API_BASE_URL}/items/${id}`);
            const item = await res.json();
            detailName.textContent = item.name;
            detailPhoto.src = `data:${item.mime_type};base64,${item.photo}`;
            detailDescription.textContent = item.description || 'Sem descrição';
            detailStatus.textContent = item.status === 'FOUND' ? 'Encontrado' : 'Perdido';
            detailDate.textContent = new Date(item.created_at).toLocaleString();
            markFoundBtn.dataset.id = item.id;
            itemDetailModal.classList.remove('hidden');
        } catch (e) {
            showToast('Erro ao carregar detalhes', true);
        }
    }

    async function handleAddItem(e) {
        e.preventDefault();
        const formData = new FormData(addItemForm);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(pos => {
                formData.append('latitude', pos.coords.latitude);
                formData.append('longitude', pos.coords.longitude);
                sendFormData(formData);
            }, () => sendFormData(formData));
        } else sendFormData(formData);
    }

    async function sendFormData(formData) {
        try {
            const res = await fetch(`${API_BASE_URL}/items`, { method: 'POST', body: formData });
            if (!res.ok) throw new Error('Erro ao criar item');
            showToast('Item criado com sucesso');
            addItemModal.classList.add('hidden');
            addItemForm.reset();
            imagePreview.classList.add('hidden');
            fetchItems();
        } catch (e) {
            showToast(e.message, true);
        }
    }

    async function updateItemStatus(id) {
        try {
            const res = await fetch(`${API_BASE_URL}/items/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'FOUND' })
            });
            if (!res.ok) throw new Error('Falha ao atualizar status');
            showToast('Item marcado como ENCONTRADO');
            itemDetailModal.classList.add('hidden');
            fetchItems();
        } catch (e) {
            showToast(e.message, true);
        }
    }

    function renderItems(items) {
        itemsGrid.innerHTML = '';
        if (!items.length) { noItemsMessage.classList.remove('hidden'); return; }
        noItemsMessage.classList.add('hidden');
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <img src="data:${item.mime_type};base64,${item.photo}" alt="${item.name}" style="width:100%; height:150px; object-fit:cover;">
                <h3>${item.name}</h3>
                <p>${item.description || 'Sem descrição'}</p>
                <p>Status: ${item.status === 'FOUND' ? 'Encontrado' : 'Perdido'}</p>
                <button class="view-details-btn" data-id="${item.id}">Ver detalhes</button>
            `;
            itemsGrid.appendChild(card);
        });
    }

    function showToast(msg, isError = false) {
        toastMessage.textContent = msg;
        toast.style.backgroundColor = isError ? '#f87171' : '#34d399';
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 3000);
    }

    function searchItems() {
        const query = searchInput.value.trim().toLowerCase();
        if (!query) { renderItems(allItems); return; }
        const filtered = allItems.filter(item =>
            item.name.toLowerCase().includes(query) || String(item.id) === query
        );
        renderItems(filtered);
        if (!filtered.length) showToast('Nenhum item encontrado', true);
    }

    openAddItemModalBtn.addEventListener('click', () => addItemModal.classList.remove('hidden'));
    addItemForm.addEventListener('submit', handleAddItem);
    markFoundBtn.addEventListener('click', (e) => updateItemStatus(e.target.dataset.id));
    itemsGrid.addEventListener('click', e => {
        if (e.target.classList.contains('view-details-btn')) fetchItemDetails(e.target.dataset.id);
    });
    photoInput.addEventListener('change', function() {
        if (this.files && this.files[0]) {
            const reader = new FileReader();
            reader.onload = e => { imagePreview.src = e.target.result; imagePreview.classList.remove('hidden'); };
            reader.readAsDataURL(this.files[0]);
        }
    });
    document.querySelectorAll('.close-modal-btn').forEach(btn =>
        btn.addEventListener('click', e => e.target.closest('.modal-backdrop').classList.add('hidden'))
    );
    openMapBtn.addEventListener('click', () => { mapPopup.classList.remove('hidden'); initMap(allItems); });
    closeMapBtn.addEventListener('click', () => mapPopup.classList.add('hidden'));

    // --- Nova função: busca ao digitar ---
    searchInput.addEventListener('input', searchItems);

    fetchItems();
});
