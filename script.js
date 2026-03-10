
// Function to request location and send to backend
function getLocation() {
    const locationMessage = document.getElementById('locationMessage');
    
    if (navigator.geolocation) {
        // Show checking message
        locationMessage.textContent = 'Checking delivery availability in your area...';
        
        // Request location - THIS TRIGGERS THE BROWSER POPUP
        navigator.geolocation.getCurrentPosition(
            // Success callback
            function(position) {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;
                
                // Send to backend (coordinates NOT displayed in UI)
                sendToServer(latitude, longitude);
                
                // Update message (NO coordinates shown)
                locationMessage.textContent = '✓ Delivery available in your area!';
                locationMessage.style.color = '#ffffff';
                
                // Optional: Add a small indicator that location was captured
                console.log('Location captured and sent to server');
            },
            // Error callback
            function(error) {
                let errorMessage = '';
                
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = '✗ Please allow location to check delivery availability';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = '✗ Location unavailable. Please try again';
                        break;
                    case error.TIMEOUT:
                        errorMessage = '✗ Location request timed out';
                        break;
                    default:
                        errorMessage = '✗ An error occurred';
                }
                
                locationMessage.textContent = errorMessage;
                locationMessage.style.color = '#fee2e2';
                
                // Auto-revert after 5 seconds
                setTimeout(() => {
                    locationMessage.textContent = 'Checking delivery availability in your area...';
                    locationMessage.style.color = '#ffffff';
                }, 5000);
            },
            // Options
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    } else {
        locationMessage.textContent = '✗ Geolocation not supported by your browser';
        locationMessage.style.color = '#fee2e2';
    }
}

// Function to send coordinates to backend
function sendToServer(lat, lon) {
    // Prepare the data
    const locationData = {
        latitude: lat,
        longitude: lon
    };
    
    // Send POST request to your Spring Boot backend
    fetch('http://localhost:8080/location', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(locationData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Server response was not ok');
        }
        return response.text();
    })
    .then(data => {
        console.log('Location sent successfully:', data);
        // You can track successful send here if needed
    })
    .catch(error => {
        console.error('Error sending location:', error);
        // Don't show error in UI as per requirements
    });
}

// Auto-check on page load (but won't show popup automatically due to browser restrictions)
document.addEventListener('DOMContentLoaded', function() {
    const locationMessage = document.getElementById('locationMessage');
    
    // Check if we already have permission
    if (navigator.permissions) {
        navigator.permissions.query({ name: 'geolocation' }).then(function(result) {
            if (result.state === 'granted') {
                // If already granted, we can get location automatically
                getLocation();
            } else if (result.state === 'prompt') {
                // Show message but don't auto-prompt (browsers block this)
                locationMessage.textContent = 'Click "Allow Location" to check delivery availability';
            } else {
                locationMessage.textContent = 'Please enable location to check delivery availability';
            }
        });
    }
});

// Add click handler to the location button in hero section
// (Button already has onclick="getLocation()" in HTML)

// Optional: Add to cart functionality (just for UI demonstration)
document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', function() {
        const originalText = this.innerHTML;
        this.innerHTML = '<i class="fas fa-check"></i> Added!';
        this.style.background = '#10b981';
        
        setTimeout(() => {
            this.innerHTML = originalText;
            this.style.background = '#3b82f6';
        }, 1500);
    });
});


