# ♻️ Eco Waste Bin Management System

### Sell Your Waste, Save the Environment

## Project Overview
Eco Waste Bin is a web-based waste management platform designed to promote recycling and environmental sustainability. It connects waste sellers with collectors and provides an organized system for waste listing, pickup management, rewards, and environmental impact tracking.

## Objectives
- Encourage waste recycling and reuse.
- Make waste collection easier and more organized.
- Connect users with waste collectors.
- Reward users for responsible waste disposal.
- Track environmental contributions.

## Technologies Used

**Backend**
- Python
- Django
- Django REST Framework
- SQLite

**Frontend**
- HTML5
- CSS3
- Bootstrap 5
- JavaScript

**Authentication**
- JWT Authentication

## Main Features

### User Module
- User Registration and Login
- User Profile Management
- Waste Listing
- Marketplace
- Pickup Requests
- Rewards and Points
- Environmental Impact Tracking

### Collector Module
- View Pickup Requests
- Accept or Reject Requests
- Manage Collection Status
- Complete Pickup Tasks

### Admin Module
- Admin Dashboard
- User Management
- Collector Management
- Pickup Monitoring
- System Management

### Additional Features
- Waste Categories
- Waste Price Information
- Reward Transactions
- Leaderboard
- Environmental Impact Calculation
- Contact Us

## Waste Categories
- Plastic
- Paper
- Metal
- E-Waste
- Other

## Project Structure
- api/accounts
- api/service
- api/marketplace
- api/pickup
- api/rewards
- api/impact
- api/contact

## Installation Guide

1. Clone the repository:

   `git clone https://github.com/sarkersajib/EcoWasteBin.git`

2. Navigate to the project directory:

   `cd EcoWasteBin`

3. Create a virtual environment:

   `python -m venv venv`

4. Activate virtual environment:

   `venv\Scripts\activate`

5. Install dependencies:

   `pip install -r requirements.txt`

6. Run migrations:

   `python manage.py migrate`

7. Start the development server:

   `python manage.py runserver`

## Future Improvements
- Online Payment Integration
- Google Maps Integration
- Mobile Application
- Advanced Environmental Analytics

## Developer
**Sajib Sarker**

GitHub: https://github.com/sarkersajib

## License
This project is developed for academic and educational purposes.
