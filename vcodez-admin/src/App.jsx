import { Routes, Route } from "react-router-dom";
import DashboardOverview from "../pages/Admindashboard";
import TrainerManagement from "../pages/Trainermanagement";
import Login from "../pages/Login";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../pages/firebase";
import { useEffect, useState } from "react";
import LoadingScreen from "../pages/Loadinscreen"
import Signup from "../pages/Signup"
import ExportImport from "../pages/Reportandanalysis"
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      setLoading(true);
      try {
        if (firebaseUser) {
          const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userDoc.exists()) {
            if (userDoc.data().role !== "admin") {
              auth.signOut();
            } else {
              setUser(userDoc.data());
            }
          } else {
            console.log("User document not found in Firestore");
          }
        } else {
          setUser(null); // Clear user when signed out
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  console.log("Current user:", user);

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <>
        <LoadingScreen />
      </>
    );
  }

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={user ? <DashboardOverview user={user} /> : <Login />}
        />
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={<DashboardOverview user={user} />}
        />
        <Route
          path="/trainers"
          element={<TrainerManagement user={user} />}
        />
        <Route path="/signup" element={<Signup />} />
        <Route path="/reportandanalysis" element={<ExportImport />} />
      </Routes>
      
      {/* Toast Container positioned at bottom right */}
      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        style={{
          fontSize: '14px',
          zIndex: 9999
        }}
      />
    </>
  );
}

export default App;