document.addEventListener('DOMContentLoaded', function() {
    // Initialize form handler when DOM is loaded
    initializeFormHandler();
});

function initializeFormHandler() {
    const form = document.getElementById('predictionForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    const judul = document.getElementById('judul').value.trim();
    const narasi = document.getElementById('narasi').value.trim();
    
    // Validate input
    if (!judul || !narasi) {
        showResult('error', '⚠️ Error', 'Judul dan narasi tidak boleh kosong!');
        return;
    }
    
    // Show loading state
    showLoading(true);
    hideResult();
    setSubmitButtonState(true);
    
    try {
        // Prepare form data
        const formData = new FormData();
        formData.append('judul', judul);
        formData.append('narasi', narasi);
        
        // Send prediction request
        const response = await fetch('/predict', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        // Handle response
        if (data.error) {
            showResult('error', '⚠️ Error', data.error);
        } else {
            handleSuccessfulPrediction(data);
        }
        
    } catch (error) {
        showResult('error', '⚠️ Error', 'Terjadi kesalahan saat menganalisis berita. Silakan coba lagi.');
        console.error('Error:', error);
    } finally {
        // Hide loading state
        showLoading(false);
        setSubmitButtonState(false);
    }
}

function handleSuccessfulPrediction(data) {
    const icon = data.kelas === 'hoax' ? '❌' : '✅';
    const title = `${icon} Hasil Analisis: ${data.hasil}`;
    
    let content = `<p><strong>Status:</strong> Berita ini terdeteksi sebagai <strong>${data.hasil}</strong></p>`;
    
    // Add confidence score if available
    if (data.confidence) {
        content += `<div class="confidence">Tingkat Kepercayaan: ${data.confidence.toFixed(1)}%</div>`;
    }
    
    // Add analyzed text preview
    content += `<div class="analyzed-text">
        <strong>Judul yang dianalisis:</strong> ${escapeHtml(data.judul)}<br>
        <strong>Narasi yang dianalisis:</strong> ${escapeHtml(data.narasi)}
    </div>`;
    
    showResult(data.kelas, title, content);
}

function showResult(type, title, content) {
    const resultDiv = document.getElementById('result');
    const resultTitle = document.getElementById('resultTitle');
    const resultContent = document.getElementById('resultContent');
    
    if (resultDiv && resultTitle && resultContent) {
        resultDiv.className = `result ${type}`;
        resultTitle.innerHTML = title;
        resultContent.innerHTML = content;
        resultDiv.style.display = 'block';
        
        // Scroll to result smoothly
        setTimeout(() => {
            resultDiv.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
        }, 100);
    }
}

function hideResult() {
    const resultDiv = document.getElementById('result');
    if (resultDiv) {
        resultDiv.style.display = 'none';
    }
}

function showLoading(show) {
    const loadingDiv = document.getElementById('loading');
    if (loadingDiv) {
        loadingDiv.style.display = show ? 'block' : 'none';
    }
}

function setSubmitButtonState(disabled) {
    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) {
        submitBtn.disabled = disabled;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Additional utility functions
function clearForm() {
    const form = document.getElementById('predictionForm');
    if (form) {
        form.reset();
    }
    hideResult();
}

function validateInput(judul, narasi) {
    const errors = [];
    
    if (!judul || judul.length < 5) {
        errors.push('Judul harus minimal 5 karakter');
    }
    
    if (!narasi || narasi.length < 20) {
        errors.push('Narasi harus minimal 20 karakter');
    }
    
    return errors;
}

// Export functions for potential testing or external use
window.FakeNewsDetector = {
    clearForm,
    validateInput,
    showResult,
    hideResult
};