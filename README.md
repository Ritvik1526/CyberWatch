# CyberWatch – Intelligent Security Operations Center (SOC)

**A MERN Stack-Based Security Monitoring and Incident Management Platform**

[Live Application](https://cyberwatch-five.vercel.app) | [GitHub Repository](https://github.com/Ritvik1526/CyberWatch) | [Backend API](https://cyberwatch-backend-ahj6.onrender.com)
Email address: samaltman@gmail.com Password: samaltman123


---

1. Project Overview
CyberWatch is an Intelligent Security Operations Center (SOC) monitoring application developed using the MERN stack.
The application helps security teams monitor security events, identify potential threats, manage alerts, investigate incidents, and maintain an audit trail of security-related activities through a centralized dashboard.

2. Features and Functionality
- User Authentication:Secure user registration and login using JWT authentication.
- Security Event Monitoring: Create, view and manage security events.
- Threat Alert Management: Create and monitor alerts with different severity levels.
- Incident Management:Convert threat alerts into incidents and track their investigation and resolution.
- Security Analytics: Visualize event severity, threat distribution and network protocol statistics.
- Audit Logging: Maintain records of important user and security-related activities.
- User Profile Management:Update profile information and change passwords.
- Dashboard: View security activity and incident statistics through a centralized interface.

3. Technologies Used
Frontend
- React.js
- Vite
- JavaScript
- HTML5 and CSS3
- Axios
- React Router
- Recharts
- Lucide React
Backend
- Node.js
- Express.js
- REST API
- JSON Web Tokens (JWT)
- Mongoose
Database
- MongoDB Atlas

Development and Deployment
- Visual Studio Code
- Git and GitHub
- Code0 VS Code Extension
- Vercel – Frontend deployment
- Render – Backend deployment

4. Application Architecture
CyberWatch follows a three-tier MERN architecture.
             USER
               |
               v
       React Frontend
          (Vercel)
               |
               | HTTP / REST API
               v
       Express.js Server
          (Render)
               |
        +------+------+
        |      |      |
        v      v      v
     Routes Controllers Middleware
               |
               v
          Mongoose ODM
               |
               v
          MongoDB Atlas

Main Backend Modules
- Authentication
- Security Events
- Threat Alerts
- Incident Management
- Analytics
- Audit Logs
- User Management
  
5. Setup and Installation

Prerequisites
- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Git
- Visual Studio Code
- 
Clone the Repository
git clone https://github.com/Ritvik1526/CyberWatch.git
cd CyberWatch

Backend Setup
cd server
npm install

Create a `.env` file inside the `server` directory:
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173

Frontend Setup
Open another terminal:
cd client
npm install


Create a `.env` file inside the `client` directory:
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK=false

6. Running the Application

Start the Backend
From the `server` directory:
npm run dev

Start the Frontend
From the `client` directory:
npm run dev

Open the application in your browser:

http://localhost:5173

Login account to access the dashboard.

7. Screenshots and Demonstration
live application can be accessed here:
https://cyberwatch-five.vercel.app

1. Login and Registration
   <img width="1401" height="907" alt="image" src="https://github.com/user-attachments/assets/b7623373-507d-41dc-b0a5-433b5fc3b183" />
2. Security Events
   <img width="1870" height="961" alt="image" src="https://github.com/user-attachments/assets/9e570575-3a1d-4302-b7bc-40a4639fc7b8" />
3. Threat Alerts
   <img width="1913" height="975" alt="image" src="https://github.com/user-attachments/assets/d446f62b-88a3-4eb9-8fb6-4f9a6f955431" />
4. Incident Management
   <img width="1897" height="946" alt="image" src="https://github.com/user-attachments/assets/dbcd1318-1311-420a-ab2f-bf5e1526c35c" />
5. Audit Logs
    <img width="1886" height="948" alt="image" src="https://github.com/user-attachments/assets/b5232388-7f98-4cb2-8fe7-4fb06bedfd32" />
6. User Profile
   <img width="1888" height="922" alt="image" src="https://github.com/user-attachments/assets/5efff783-7834-4955-8de2-ecfbec6a423b" />

8. AI-Assisted Development Experience – Code0

The Code0 VS Code extension was used during the development process as an AI-assisted development tool.
It supported development activities such as code generation, implementation guidance, debugging and code refinement.
AI-generated suggestions were reviewed, tested and verified before being incorporated into the application.

9. Specific Development Tasks Assisted by Code0
Task 1 – JWT Authentication Implementation
- Task: Implement user registration, login and protected API routes.
- AI Assistance: Used Code0 to assist with generating authentication logic, JWT token handling, password hashing and authentication middleware.
- Independent Verification: Tested registration and login using valid credentials and verified that protected routes require authentication.
- Final Outcome: Successfully implemented user authentication and protected access to CyberWatch modules.

Task 2 – Security Event Management
- Task: Develop APIs to create, retrieve and manage security events.
- AI Assistance: Used Code0 to assist with creating Mongoose schemas, Express routes and controller functions for security event management.
- Independent Verification: Created a security event through the application and verified that it appeared in the events table.
- Final Outcome: Implemented security event creation, storage and retrieval using MongoDB.

  Task 3 – Threat Alert and Incident Management
- Task: Implement threat alert creation and conversion of alerts into incidents.
- AI Assistance: Used Code0 to assist with implementing alert controllers, incident creation logic and REST API routes.
- Independent Verification: Created a brute-force attack alert and converted it into an incident. Verified that the incident appeared in the Incidents page.
- Final Outcome: Successfully implemented the alert-to-incident workflow.
