  Video-on-Demand Platform (Node.js + Express + MongoDB)

This project is a backend architecture for a Video-on-Demand platform (like Netflix).
It supports user registration, login, subscription, referral, video CRUD, and video watching with analytics.

🚀 How to Run the Server

Follow the steps below to run the project locally.

✅ 1. Clone the Repository
git clone 
cd src

✅ 2. Install Dependencies
npm install

✅ 3. Create a .env File

Create a .env file in the root directory:

PORT=4000
MONGO_URI=your_mongodb_connection_url eg("mongodb://localhost:27017/vod")
JWT_SECRET=your_generated_secret_key eg("6e4c1a7b9f0d2c3e8a9f1b7d4e6c2f8a1d3b7e9c4f1a8d6e9b2f4c7a3d8f1e2")

✅ 4. Start the Server
🔥 Development Mode (auto restart using nodemon)
npm run dev

▶ Normal Mode
node server.js


If everything works, you should see:

Server running on port 5000
MongoDB Connected


🧪 Postman Testing Routes

Use the following API endpoints to test the project in Postman.

👤 User Authentication
1. Register User

POST

http://localhost:4000/api/users/register


Example Body:

{
  "name": "Harsh",
  "email": "harsh@example.com",
  "password": "123456"
}

2. Login User

POST

http://localhost:4000/api/users/login


Example Body:

{
  "email": "harsh@example.com",
  "password": "123456"
}


Save the returned token for protected routes.

🎬 Video Routes
3. Create Video (Protected)

POST

http://localhost:4000/api/videos


Headers:

Authorization: Bearer <TOKEN>


Body:

{
  "title": "Sample Video",
  "description": "This is a test video"
}

4. Get All Videos

GET

http://localhost:4000/api/videos

5. Watch a Video (Protected + Requires Subscription)

POST

http://localhost:4000/api/videos/6931e65e4fedf6c610940255/watch


Headers:

Authorization: Bearer <TOKEN>

⭐ User Subscription
6. Subscribe a User (Protected)

POST

http://localhost:4000/api/users/6931deb44fedf6c610940251/subscribe


Headers:

Authorization: Bearer <TOKEN>

🎁 Referral System
7. Register User With Referral Code

POST

http://localhost:4000/api/users/register


Example Body:

{
  "name": "Friend",
  "email": "friend@example.com",
  "password": "123456",
  "referralCode": "HARSH123"
}

👀 Watch Count Test
8. Watch Video Again to Increase Views

POST

http://localhost:4000/api/videos/6931e65e4fedf6c610940255/watch
