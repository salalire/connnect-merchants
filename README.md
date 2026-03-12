# Rural-Urban Connect

A platform connecting rural and urban merchants in Ethiopia for direct trade, eliminating middlemen.

## Features

- User registration for rural and urban merchants
- Product listings (available products and requests)
- Direct messaging between merchants
- Search and filter marketplace
- Manage your own listings

## Tech Stack

- Backend: Django + Django REST Framework
- Frontend: HTML, CSS, JavaScript
- Database: SQLite (development)

## Setup Instructions

### Backend Setup

1. Install Python dependencies:
```bash
cd backend
pip install -r ../requirements.txt
```

2. Run migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

3. Create superuser (admin):
```bash
python manage.py createsuperuser
```

4. Run development server:
```bash
python manage.py runserver
```

Backend will run on http://localhost:8000

### Frontend Setup

1. Open frontend/index.html in a web browser, or use a simple HTTP server:
```bash
cd frontend
python -m http.server 3000
```

Frontend will be available at http://localhost:3000

## Usage

1. Register as either a rural or urban merchant
2. Login to your account
3. Browse marketplace or create listings
4. Contact other merchants via messaging
5. Negotiate prices and arrange delivery directly

## Project Structure

```
rural-urban-connect/
├── backend/
│   ├── accounts/          # User authentication and profiles
│   ├── marketplace/       # Product listings
│   ├── messaging/         # Direct messaging
│   └── config/            # Django settings
├── frontend/
│   ├── css/               # Styles
│   ├── js/                # JavaScript files
│   └── *.html             # HTML pages
└── requirements.txt
```

## API Endpoints

- POST /api/accounts/register/ - Register new user
- POST /api/accounts/login/ - Login
- GET /api/accounts/me/ - Get current user
- GET /api/marketplace/listings/ - Get all listings
- POST /api/marketplace/listings/ - Create listing
- GET /api/messaging/conversations/ - Get conversations
- POST /api/messaging/conversations/{id}/messages/ - Send message

## License

MIT
