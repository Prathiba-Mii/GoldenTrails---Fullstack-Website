function initMap(listingTitle, address, listingId) {
  // Initialize map centered on India
  const map = L.map('map').setView([20.5937, 78.9629], 5);
  
  // Add tile layer
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18
  }).addTo(map);

  // Show loading indicator
  const loadingControl = L.control({position: 'topleft'});
  loadingControl.onAdd = function(map) {
    const div = L.DomUtil.create('div', 'loading-control');
    div.innerHTML = '<div class="loading-spinner">🌍 Loading location...</div>';
    return div;
  };
  loadingControl.addTo(map);

  // Geocode the address
  fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`)
    .then(res => {
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .then(data => {
      // Remove loading indicator
      map.removeControl(loadingControl);
      
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        
        // Center map on found location
        map.setView([lat, lon], 13);
        
        // Create ENHANCED custom icon
        const customIcon = L.divIcon({
          className: 'custom-property-marker',
          html: `
            <div class="marker-container">
              <div class="marker-pin">
                <div class="marker-icon">🏠</div>
              </div>
              <div class="marker-shadow"></div>
            </div>
          `,
          iconSize: [40, 50],
          iconAnchor: [20, 50],
          popupAnchor: [0, -50]
        });
        
        // Create ENHANCED popup content
        const popupContent = `
          <div class="custom-popup">
            <div class="popup-header">
              <h4 class="popup-title">${listingTitle}</h4>
            </div>
            <div class="popup-body">
              <p class="popup-address">
                <span class="location-icon">📍</span>
                ${address}
              </p>
              <div class="popup-coordinates">
                <small class="text-muted">
                  Coordinates: ${lat.toFixed(4)}, ${lon.toFixed(4)}
                </small>
              </div>
            </div>
            <div class="popup-footer">
              <a href="/listings/${listingId}" class="popup-link">
                View Details →
              </a>
            </div>
          </div>
        `;
        
        // Add marker with enhanced popup
        const marker = L.marker([lat, lon], { icon: customIcon })
          .addTo(map)
          .bindPopup(popupContent, {
            maxWidth: 300,
            className: 'custom-popup-wrapper'
          })
          .openPopup();
          
        // Add click handler with animation
        marker.on('click', function() {
          this.getElement().style.animation = 'markerBounce 0.6s ease-in-out';
          setTimeout(() => {
            if (this.getElement()) {
              this.getElement().style.animation = '';
            }
          }, 600);
        });
        
      } else {
        // Enhanced fallback with custom error marker
        map.setView([20.5937, 78.9629], 5);
        
        const errorIcon = L.divIcon({
          className: 'custom-property-marker error-marker',
          html: `
            <div class="marker-container">
              <div class="marker-pin error-pin">
                <div class="marker-icon">❓</div>
              </div>
              <div class="marker-shadow"></div>
            </div>
          `,
          iconSize: [40, 50],
          iconAnchor: [20, 50],
          popupAnchor: [0, -50]
        });
        
        L.marker([20.5937, 78.9629], { icon: errorIcon })
          .addTo(map)
          .bindPopup(`
            <div class="custom-popup error-popup">
              <div class="popup-header">
                <h4 class="popup-title">${listingTitle}</h4>
              </div>
              <div class="popup-body">
                <p class="popup-warning">⚠️ Exact location not found</p>
                <p class="popup-address">${address}</p>
              </div>
              <div class="popup-footer">
                <a href="/listings/${listingId}" class="popup-link">
                  View Details →
                </a>
              </div>
            </div>
          `, {
            maxWidth: 300,
            className: 'custom-popup-wrapper'
          })
          .openPopup();
      }
    })
    .catch(err => {
      console.error("Geocoding error:", err);
      // Remove loading indicator
      try {
        map.removeControl(loadingControl);
      } catch(e) {}
      
      // Enhanced error state
      map.setView([20.5937, 78.9629], 5);
      
      const errorIcon = L.divIcon({
        className: 'custom-property-marker error-marker',
        html: `
          <div class="marker-container">
            <div class="marker-pin error-pin">
              <div class="marker-icon">❌</div>
            </div>
            <div class="marker-shadow"></div>
          </div>
        `,
        iconSize: [40, 50],
        iconAnchor: [20, 50],
        popupAnchor: [0, -50]
      });
      
      L.marker([20.5937, 78.9629], { icon: errorIcon })
        .addTo(map)
        .bindPopup(`
          <div class="custom-popup error-popup">
            <div class="popup-header">
              <h4 class="popup-title">${listingTitle}</h4>
            </div>
            <div class="popup-body">
              <p class="popup-error">❌ Unable to load location</p>
              <p class="popup-address">${address}</p>
              <small class="connection-error">Please check your internet connection</small>
            </div>
            <div class="popup-footer">
              <a href="/listings/${listingId}" class="popup-link">
                View Details →
              </a>
            </div>
          </div>
        `, {
          maxWidth: 300,
          className: 'custom-popup-wrapper'
        })
        .openPopup();
    });
}