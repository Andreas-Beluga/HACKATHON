let map;
let markerCluster;

function initMap(allItems) {
    if (!map) {
        map = L.map('map').setView([0, 0], 2);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);
        markerCluster = L.markerClusterGroup();
        map.addLayer(markerCluster);
    } else {
        markerCluster.clearLayers();
    }

    allItems.forEach(item => {
        if (item.latitude && item.longitude) {
            const icon = L.icon({
                iconUrl: `data:${item.mime_type};base64,${item.photo}`,
                iconSize: [40, 40] // tamanho reduzido
            });
            const marker = L.marker([item.latitude, item.longitude], { icon });
            marker.bindPopup(`<b>${item.name}</b><br>${item.description || 'Sem descrição'}`);
            markerCluster.addLayer(marker);
        }
    });

    if (markerCluster.getLayers().length > 0) {
        map.fitBounds(markerCluster.getBounds().pad(0.5));
    }
}
