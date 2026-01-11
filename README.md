# TTRPG Character Tracker

A fully modular, mobile-responsive character tracker built with React, Vite, and Firebase. Designed to be system-agnostic but currently configured for the **Vagabond** TTRPG system.

## Features

- **Modular Architecture:** System rules are separated into config files (e.g., `src/systems/vagabond.js`).
- **Hybrid Storage:** - **Guest Mode:** Uses LocalStorage for offline/local use.
  - **Synced Mode:** Uses Firebase Auth & Firestore for cross-device syncing.
- **Mobile First:** Responsive design using Styled Components.
- **Dynamic Calculations:** Automatically handles stats, derived attributes, and encumbrance.

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing.

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone [https://github.com/yourusername/your-repo-name.git](https://github.com/yourusername/your-repo-name.git)
   cd your-repo-name
   Install Dependencies
   ```

Bash

npm install
Configure Environment Variables This project uses Firebase. You must create a .env file in the root directory to connect to your own Firebase project.

Create a file named .env and add your keys:

Code snippet

VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
Run the Development Server

Bash

npm run dev
Open http://localhost:5173 to view it in the browser.

🛠️ Firebase Setup (For Synced Users)
To enable the "Login/Sync" features:

Go to the Firebase Console.

Create a new project.

Enable Authentication (Email/Password or Google).

Enable Firestore Database.

Copy your project config keys into your .env file as shown above.

🏗️ Building for Production
To create a production build (optimizes code for deployment):

Bash

npm run build
The output will be in the dist/ folder, ready to be deployed to Vercel, Netlify, or Firebase Hosting.

🎨 Customization
To customize the rules for a different TTRPG system, modify or duplicate the configuration file located at: src/systems/vagabond.js
