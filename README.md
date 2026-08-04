# 🌿 LeafCheck – Plant Disease Detection System

LeafCheck is a full-stack web application that uses deep learning to identify plant diseases from leaf images. The system allows users to upload an image of a plant leaf, predicts the disease using a trained Convolutional Neural Network (CNN), and provides useful information such as symptoms, causes, treatment, and prevention. Users can also create an account to keep track of their previous predictions through a personalized dashboard.

The project was developed as a Computer Engineering academic project to demonstrate the practical application of Artificial Intelligence, Machine Learning, and modern web development technologies in agriculture.

---

## ✨ Features

- User Registration and Login with JWT Authentication
- Upload plant leaf images for disease prediction
- Deep Learning-based disease classification using TensorFlow/Keras
- Displays prediction confidence score
- Provides disease description, symptoms, causes, treatment, and prevention
- Stores uploaded images with prediction history
- Dashboard showing user statistics and recent predictions
- Prediction history with image preview
- Delete prediction history
- Responsive and modern user interface

---

## 🛠 Technologies Used

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router
- Axios

### Backend
- FastAPI
- SQLAlchemy
- Pydantic
- Uvicorn

### Database
- PostgreSQL

### Machine Learning
- TensorFlow
- Keras
- NumPy
- Matplotlib

### Authentication
- JWT (JSON Web Token)
- Passlib (bcrypt)

---

## 📁 Project Structure

```
LeafCheck/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── app/
│   │   ├── database/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── services/
│   │   ├── ml/
│   │   ├── schemas/
│   │   └── main.py
│   ├── uploads/
│   ├── requirements.txt
│   └── .env
│
└── Train_plant_disease.ipynb
```

---

## ⚙ How It Works

1. The user uploads a plant leaf image.
2. The backend saves the uploaded image.
3. The image is resized and preprocessed.
4. The trained CNN model predicts the disease.
5. Prediction details are stored in the PostgreSQL database.
6. The result, confidence score, and disease information are returned to the frontend.
7. The uploaded image and prediction are displayed and saved in the user's history.

---

## 🧠 Machine Learning Model

The disease prediction model was developed using TensorFlow and Keras. A Convolutional Neural Network (CNN) was trained on a plant disease image dataset consisting of multiple plant species and disease classes.

The training pipeline includes:

- Image preprocessing
- Image resizing
- Data batching
- CNN model training
- Validation
- Model evaluation
- Model export (`trained_model.keras`)

The trained model is loaded once when the FastAPI server starts to ensure faster predictions.

---

## 📊 Main Modules

### Authentication
- User Registration
- User Login
- JWT Token Generation
- Protected Routes

### Disease Prediction
- Upload Image
- CNN Prediction
- Confidence Score
- Disease Information

### Dashboard
- Total Predictions
- Healthy Results
- Diseases Detected
- Recent Predictions
- User Profile

### Prediction History
- View Previous Predictions
- View Uploaded Images
- Delete Prediction Records

---

## 🚀 Getting Started

### Clone the Repository

```bash
git clone https://github.com/yourusername/LeafCheck.git
```

---

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

### Backend Setup

```bash
cd backend

pip install -r requirements.txt

python -m uvicorn app.main:app --reload
```

Backend runs on:

```
http://127.0.0.1:8000
```

API Documentation:

```
http://127.0.0.1:8000/docs
```

---

## 📷 Future Improvements

- Mobile application
- Real-time camera detection
- Transfer learning models (EfficientNet, MobileNet, ResNet)
- Disease severity estimation
- Fertilizer recommendation
- Weather-based disease prediction
- Multi-language support
- PDF report generation
- Email notifications

---

## 👨‍💻 Author

**Asim Pandey**

Bachelor of Engineering in Computer Engineering

Nepal College of Information Technology (NCIT)

GitHub: https://github.com/pandeyAsim

---

## 📄 License

This project was developed for educational and research purposes. Feel free to use and modify it for learning, but please provide appropriate credit if you build upon this work.

---

If you found this project helpful, consider giving it a ⭐ on GitHub.
