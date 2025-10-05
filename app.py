from flask import Flask, render_template, request, jsonify
import pickle
import re
import os

app = Flask(__name__)

# Pastikan folder static ada
if not os.path.exists('static'):
    os.makedirs('static')
if not os.path.exists('static/css'):
    os.makedirs('static/css')
if not os.path.exists('static/js'):
    os.makedirs('static/js')

# Load model saat aplikasi dimulai
try:
    with open('model_bundle.pkl', 'rb') as f:
        model_bundle = pickle.load(f)
    
    vectorizer = model_bundle['vectorizer']
    model = model_bundle['model']
    print("Model berhasil dimuat!")
except Exception as e:
    print(f"Error loading model: {e}")
    vectorizer = None
    model = None

def preprocess_text(text):
    """Preprocessing text sederhana"""
    # Hapus karakter khusus dan angka
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    # Convert ke lowercase
    text = text.lower()
    # Hapus extra whitespace
    text = ' '.join(text.split())
    return text

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Ambil data dari form
        judul = request.form.get('judul', '')
        narasi = request.form.get('narasi', '')
        
        if not judul or not narasi:
            return jsonify({
                'error': 'Judul dan narasi tidak boleh kosong!'
            })
        
        # Gabungkan judul dan narasi
        full_text = f"{judul} {narasi}"
        
        # Preprocessing
        processed_text = preprocess_text(full_text)
        
        if model is None:
            return jsonify({
                'error': 'Model tidak tersedia. Pastikan file model.pkl ada di direktori yang sama.'
            })
        
        # Prediksi menggunakan model
        # Catatan: Sesuaikan bagian ini dengan cara model Anda memproses input
        vec = vectorizer.transform([processed_text])
        # Prediksi menggunakan stacking model
        prediction = model.predict(vec)
        #prediction_proba = model.predict_proba([processed_text]) if hasattr(model, 'predict_proba') else None
        
        # Interpretasi hasil
        if prediction[0] == 0:
            hasil = "HOAX"
        else:
            hasil = "VALID"
        
        return jsonify({
            'hasil': hasil,
            'judul': judul,
            'narasi': narasi[:200] + "..." if len(narasi) > 200 else narasi
        })
        
    except Exception as e:
        return jsonify({
            'error': f'Terjadi kesalahan: {str(e)}'
        })

if __name__ == '__main__':
    app.run(debug=True)