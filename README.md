<div align="center">

🛵 QuickDelivery

Real-Time Logistics & Tracking Application

A powerful full-stack mobile application demonstrating bi-directional real-time communication using React Native (Expo) and Socket.io.

Seamlessly sync order status and live GPS location between Riders and Customers.

View Demo • Installation • Tech Stack • Troubleshooting

</div>

📱 Project Overview

QuickDelivery solves the challenge of real-time asset tracking in mobile apps. It eliminates the need for manual refreshing by establishing a persistent WebSocket connection.

Rider App: Broadcasts GPS coordinates and updates delivery status.

Customer App: Listens for events and renders a moving bike marker on a live map interactively.

✨ Key Features

Feature

Description

🔄 Live Synchronization

Instantly syncs order status (Idle, Picking Up, En Route, Delivered) across devices.

🗺️ Real-Time Mapping

Visualizes rider movement on an interactive map using react-native-maps.

⚡ WebSocket Powered

Uses Socket.io for low-latency, event-driven communication (no polling).

🎭 Dual-Role Interface

One codebase supporting both Sender (Rider) and Receiver (Customer) modes.

📍 GPS Simulation

Built-in developer tool to simulate movement for testing without leaving your desk.

🛠 Tech Stack

Frontend (Mobile)

Framework: React Native (via Expo)

Maps: react-native-maps

Real-time: socket.io-client

Environment: Expo Go / Development Build

Backend (Server)

Runtime: Node.js

Framework: Express.js

WebSocket Engine: Socket.io

Dev Tool: Nodemon (for hot-reloading)

🚀 Getting Started

Follow these steps to get the fleet running on your local machine.

Prerequisites

Node.js (v14 or newer)

Expo Go app installed on your physical device (or an Emulator).

1️⃣ Backend Setup (The Server)

The server acts as the central hub, broadcasting events between the Rider and Customer.

# 1. Navigate to the server folder
cd server

# 2. Install dependencies
npm install

# 3. Ignite the engine
# For production/standard run:
npm start

# For development (with auto-restart):
npm run dev


Server will listen on port 3000

2️⃣ Frontend Setup (The App)

# 1. Navigate to the app folder
cd app

# 2. Install packages
npx expo install socket.io-client react-native-maps

# 3. Start the Metro Bundler
npx expo start


⚠️ Critical Network Configuration

Socket.io requires the exact IP address of your server to connect from a physical device. Localhost won't work on your phone.

Find your computer's Local LAN IP (e.g., 192.168.1.5).

Windows: ipconfig

Mac: ipconfig getifaddr en0

Linux: hostname -I

Open app/index.js.

Update the getSocketUrl function:

const getSocketUrl = () => {
  // Android Emulator default
  if (Platform.OS === 'android') return '[http://10.0.2.2:3000](http://10.0.2.2:3000)'; 
  
  // 🚨 REPLACE THIS with your computer's LAN IP 🚨
  return '[http://192.168.1.5:3000](http://192.168.1.5:3000)'; 
};


🎮 How to Use

Launch: Open the app on two devices (or 1 Phone + 1 Simulator).

Device A (The Rider): * Select "I am a Rider".

Tap "En Route".

Tap "Simulate Movement" to broadcast location changes.

Device B (The Customer):

Select "I am a Customer".

Watch the bike icon move and status update in real-time!

❓ Troubleshooting

1. "Socket connection error" or "xhr poll error"

Cause: The app cannot reach the server.

Fix: Ensure your phone and computer are on the same Wi-Fi network. Double-check the IP address in app/index.js.

2. Map is blank/grid only

Cause: Google Maps API key configuration (Android) or Apple Maps simulator issues.

Fix: For testing, react-native-maps works out of the box on iOS Simulator (Apple Maps). On Android, you may need to configure an API key in app.json if you build the APK, but it often works in Expo Go without one for basic testing.

3. "Network Request Failed"

Cause: Android blocks HTTP (non-HTTPS) traffic by default in production builds.

Fix: In Expo Go, this is handled. For standalone builds, ensure android:usesCleartextTraffic="true" is in your AndroidManifest.xml.

📂 Project Structure

QuickDelivery/
├── app/                  # React Native Expo App
│   ├── assets/           # Images and icons
│   ├── app/index.js      # Main App Entry & UI Logic
│   ├── app.json          # Expo Configuration
│   └── package.json      # Frontend Dependencies
│
└── server/               # Node.js Backend
    ├── server.js         # Socket.io Server Logic
    └── package.json      # Backend Dependencies (Express, Socket.io, Nodemon)


📄 License

This project is open-source and available under the MIT License.

🤝 Acknowledgements

Special thanks to @Orhan Gazi for the technical insights on optimizing Socket.io for mobile networks.

<div align="center">
<sub>Built with ❤️ using React Native & Expo</sub>
</div>
