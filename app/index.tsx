import React, { useEffect, useState } from "react";
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import io from "socket.io-client";

// !!! NETWORK CONFIGURATION !!!
// If using a physical device, replace 'localhost' with your computer's LAN IP (e.g., http://192.168.1.5:3000).
// Android Emulator uses 10.0.2.2 to access the host machine's localhost.
// iOS Simulator uses localhost.
const getSocketUrl = () => {
  // if (Platform.OS === "android") return "http://10.0.2.2:3000";
  // return "http://localhost:3000";
  return "http://192.168.0.150:3000";
};

const socket = io(getSocketUrl(), {
  autoConnect: false,
});

const RIDER_ID = "rider-1";

export default function App() {
  const [role, setRole] = useState(null); // 'rider' or 'customer'
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    socket.connect();

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
      setConnected(true);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
      setConnected(false);
    });

    socket.on("connect_error", (err) => {
      console.log("Socket connection error:", err);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>QuickDelivery</Text>
          <View
            style={[
              styles.badge,
              connected ? styles.badgeOnline : styles.badgeOffline,
            ]}
          >
            <Text style={styles.badgeText}>
              {connected ? "ONLINE" : "OFFLINE"}
            </Text>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          {role === null ? (
            <RoleSelection onSelect={setRole} />
          ) : role === "rider" ? (
            <RiderView onBack={() => setRole(null)} />
          ) : (
            <CustomerView onBack={() => setRole(null)} />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

// --- SCREEN: Role Selection ---
function RoleSelection({ onSelect }) {
  return (
    <View style={styles.centerContent}>
      <Text style={styles.title}>Choose Your Role</Text>

      <TouchableOpacity
        style={styles.roleButton}
        onPress={() => onSelect("rider")}
      >
        <Text style={styles.roleIcon}>🚴</Text>
        <View>
          <Text style={styles.roleTitle}>I am a Rider</Text>
          <Text style={styles.roleSubtitle}>Broadcast status & location</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.roleButton, styles.customerButton]}
        onPress={() => onSelect("customer")}
      >
        <Text style={styles.roleIcon}>📦</Text>
        <View>
          <Text style={styles.customerTitle}>I am a Customer</Text>
          <Text style={styles.customerSubtitle}>Track delivery live</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

// --- SCREEN: Rider Interface ---
function RiderView({ onBack }) {
  const [status, setStatus] = useState("Idle");
  const [location, setLocation] = useState({ lat: 37.78825, lng: -122.4324 });

  useEffect(() => {
    // Join the specific room for this rider ID
    socket.emit("join_room", RIDER_ID);
  }, []);

  const sendUpdate = (newStatus, newLocation) => {
    const payload = {
      riderId: RIDER_ID,
      status: newStatus || status,
      location: newLocation || location,
    };
    console.log("Sending update for rider:", payload);

    // Send to server
    socket.emit("update_status", payload);

    // Optimistic UI update
    if (newStatus) setStatus(newStatus);
    if (newLocation) setLocation(newLocation);
  };

  const simulateMovement = () => {
    // Simulate moving approx 100 meters
    const newLat = location.lat + (Math.random() - 0.5) * 0.009;
    const newLng = location.lng + (Math.random() - 0.5) * 0.009;
    const newLoc = { lat: newLat, lng: newLng };
    sendUpdate(null, newLoc);
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <Text style={styles.backText}>← Back to Menu</Text>
      </TouchableOpacity>

      <Text style={styles.viewTitle}>Rider Dashboard</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Current Status</Text>
        <Text style={[styles.statusValue, { color: getStatusColor(status) }]}>
          {status}
        </Text>
      </View>

      <Text style={styles.sectionHeader}>Update Status</Text>
      <View style={styles.grid}>
        {["Idle", "Picking Up", "En Route", "Delivered"].map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.actionButton, status === s && styles.activeButton]}
            onPress={() => sendUpdate(s, null)}
          >
            <Text
              style={[styles.actionText, status === s && styles.activeText]}
            >
              {s}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.simulationBox}>
        <Text style={styles.simulationTitle}>GPS Simulation</Text>
        <Text style={styles.coords}>
          Lat: {location.lat.toFixed(5)}, Lng: {location.lng.toFixed(5)}
        </Text>
        <TouchableOpacity style={styles.moveButton} onPress={simulateMovement}>
          <Text style={styles.moveButtonText}>📍 Simulate Movement</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// --- SCREEN: Customer Interface ---
function CustomerView({ onBack }) {
  const [riderData, setRiderData] = useState(null);

  useEffect(() => {
    socket.emit("join_room", RIDER_ID);

    socket.on("rider_update", (data) => {
      console.log("Received rider update:", data);
      setRiderData(data);
    });

    return () => {
      socket.off("rider_update");
    };
  }, []);

  return (
    <View style={styles.scrollContent}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <Text style={styles.backText}>← Back to Menu</Text>
      </TouchableOpacity>

      <Text style={styles.viewTitle}>Track Order</Text>

      {!riderData ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Connecting to rider...</Text>
          <Text style={styles.loadingSubtext}>
            Waiting for rider to come online
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.driverCard}>
            <View style={styles.driverIcon}>
              <Text style={{ fontSize: 24 }}>👤</Text>
            </View>
            <View>
              <Text style={styles.driverLabel}>Your Rider</Text>
              <Text style={styles.driverName}>
                {riderData.name || "Md Alauddin"}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.statusCard,
              { borderLeftColor: getStatusColor(riderData.status) },
            ]}
          >
            <Text style={styles.label}>Live Status</Text>
            <Text
              style={[
                styles.bigStatus,
                { color: getStatusColor(riderData.status) },
              ]}
            >
              {riderData.status}
            </Text>
            <Text style={styles.timestamp}>
              Last updated:{" "}
              {new Date(riderData.lastUpdated).toLocaleTimeString()}
            </Text>
          </View>

          <View style={styles.mapCard}>
            <Text style={styles.mapTitle}>LIVE MAP VIEW</Text>
            <View style={styles.mapContainer}>
              <MapView
                style={styles.map}
                region={{
                  latitude: riderData.location.lat,
                  longitude: riderData.location.lng,
                  latitudeDelta: 0.005,
                  longitudeDelta: 0.005,
                }}
              >
                <Marker
                  coordinate={{
                    latitude: riderData.location.lat,
                    longitude: riderData.location.lng,
                  }}
                >
                  <View style={styles.markerContainer}>
                    <Text style={styles.markerIcon}>🛵</Text>
                  </View>
                </Marker>
              </MapView>
            </View>
          </View>
        </>
      )}
    </View>
  );
}

// Helpers
const getStatusColor = (status) => {
  switch (status) {
    case "Idle":
      return "#9E9E9E";
    case "Picking Up":
      return "#FF9800";
    case "En Route":
      return "#2196F3";
    case "Delivered":
      return "#4CAF50";
    default:
      return "#333";
  }
};

const styles = StyleSheet.create({
  // New Map Styles
  mapCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginTop: 20,
    overflow: "hidden",
    elevation: 2,
  },
  mapContainer: { height: 250, width: "100%" },
  map: { width: "100%", height: "100%" },
  simulationTitle: {
    padding: 15,
    paddingBottom: 5,
    color: "#4A5568",
    fontWeight: "bold",
    fontSize: 16,
  },
  controls: { padding: 15, backgroundColor: "#2D3748" },
  markerContainer: {
    backgroundColor: "#fff",
    padding: 5,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#2B6CB0",
    elevation: 4,
  },
  markerIcon: { fontSize: 24 },
  safeArea: { flex: 1, backgroundColor: "#F5F7FA" },
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E1E4E8",
  },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#1A202C" },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeOnline: { backgroundColor: "#E6FFFA", borderColor: "#38B2AC" },
  badgeOffline: { backgroundColor: "#FFF5F5", borderColor: "#FC8181" },
  badgeText: { fontSize: 10, fontWeight: "bold", color: "#333" },

  content: { flex: 1, padding: 20 },
  centerContent: { flex: 1, justifyContent: "center", alignItems: "center" },

  title: {
    fontSize: 24,
    marginBottom: 30,
    fontWeight: "700",
    color: "#2D3748",
  },
  roleButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2B6CB0",
    padding: 20,
    borderRadius: 16,
    marginBottom: 15,
    width: "100%",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  customerButton: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#E2E8F0",
  },
  roleIcon: { fontSize: 32, marginRight: 15 },
  roleTitle: { fontSize: 18, color: "#fff", fontWeight: "bold" },
  roleSubtitle: { fontSize: 13, color: "#BEE3F8" },

  customerTitle: { fontSize: 18, color: "#2D3748", fontWeight: "bold" },
  customerSubtitle: { fontSize: 13, color: "#718096" },

  // Rider & Customer Common
  scrollContent: { paddingBottom: 40 },
  backButton: { marginBottom: 15 },
  backText: { color: "#718096", fontSize: 16, fontWeight: "500" },
  viewTitle: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#1A202C",
  },

  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
  },
  label: {
    fontSize: 12,
    color: "#A0AEC0",
    fontWeight: "bold",
    textTransform: "uppercase",
    marginBottom: 5,
  },
  statusValue: { fontSize: 24, fontWeight: "800" },

  sectionHeader: {
    fontSize: 16,
    fontWeight: "700",
    color: "#4A5568",
    marginBottom: 10,
    marginTop: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionButton: {
    width: "48%",
    backgroundColor: "#EDF2F7",
    paddingVertical: 15,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  activeButton: { backgroundColor: "#EBF8FF", borderColor: "#4299E1" },
  actionText: { fontWeight: "600", color: "#4A5568" },
  activeText: { color: "#2B6CB0" },

  simulationBox: {
    backgroundColor: "#2D3748",
    padding: 20,
    borderRadius: 16,
    marginTop: 20,
  },
  simulationTitle: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 5,
  },
  coords: {
    color: "#A0AEC0",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontSize: 12,
    marginBottom: 15,
  },
  moveButton: {
    backgroundColor: "#4299E1",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  moveButtonText: { color: "#fff", fontWeight: "bold" },

  // Customer Specific
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    height: 300,
  },
  loadingText: {
    fontSize: 18,
    color: "#4A5568",
    fontWeight: "600",
    marginBottom: 8,
  },
  loadingSubtext: { fontSize: 14, color: "#A0AEC0" },

  driverCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 16,
    marginBottom: 15,
  },
  driverIcon: {
    width: 50,
    height: 50,
    backgroundColor: "#EDF2F7",
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },
  driverLabel: { fontSize: 12, color: "#A0AEC0", fontWeight: "bold" },
  driverName: { fontSize: 18, fontWeight: "700", color: "#2D3748" },

  statusCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    borderLeftWidth: 6,
    elevation: 2,
  },
  bigStatus: { fontSize: 32, fontWeight: "800", marginVertical: 8 },
  timestamp: { fontSize: 12, color: "#A0AEC0" },

  mapPlaceholder: {
    height: 250,
    backgroundColor: "#E2E8F0",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },
  mapTitle: {
    position: "absolute",
    top: 15,
    left: 15,
    fontSize: 12,
    fontWeight: "bold",
    color: "#A0AEC0",
    letterSpacing: 1,
  },
  mapPin: { alignItems: "center", justifyContent: "center", marginBottom: 10 },
  coordBadge: {
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  coordText: {
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontSize: 18,
    color: "#4A5568",
    fontWeight: "600",
  },
});
