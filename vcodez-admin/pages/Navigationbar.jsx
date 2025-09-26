import React, { useState, useEffect } from "react";
import {
  BarChart3,
  Users,
  Calendar,
  Menu,
  X,
  LogOut,
  AlertCircle,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { auth } from "./firebase";
import { toast } from "react-toastify";

const AdminSidebar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navigationItems = [
    { 
      id: "overview", 
      label: "Dashboard Overview", 
      icon: BarChart3, 
      path: "/dashboard",
      gradient: "from-emerald-500 to-cyan-600",
      hoverColor: "hover:bg-gradient-to-r hover:from-emerald-50 hover:to-cyan-50"
    },
    { 
      id: "trainer-management", 
      label: "Trainer Management", 
      icon: Users, 
      path: "/trainers",
      gradient: "from-cyan-500 to-blue-600",
      hoverColor: "hover:bg-gradient-to-r hover:from-cyan-50 hover:to-blue-50"
    },
    { 
      id: "attendance-reports", 
      label: "Attendance Reports", 
      icon: Calendar, 
      path: "/reportandanalysis",
      gradient: "from-blue-500 to-emerald-600",
      hoverColor: "hover:bg-gradient-to-r hover:from-blue-50 hover:to-emerald-50"
    },
  ];

  // Current active path based on router location
  const currentPath = location.pathname;

  const handleNavigation = (path) => {
    setIsMobileMenuOpen(false);
    navigate(path);
  };

  const handleLogoutClick = () => {
    setShowLogoutDialog(true);
    setIsMobileMenuOpen(false);
  };

  const handleLogoutConfirm = async() => {
    console.log("Logging out...");
  await  auth.signOut();
      navigate("/login");

toast.success("Logged out successfully!");
  };

  return (
    <>
      {/* Mobile Header */}
      <div className="bg-gradient-to-r from-emerald-600 via-cyan-600 to-blue-700 shadow-lg px-4 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
       
          <h1 className="text-xl font-bold text-white">Vcodez</h1>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg text-white hover:bg-opacity-20 transition-all duration-200 transform hover:scale-105 cursor-pointer"
        >
          {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0  bg-opacity-50 z-40 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 z-50 w-72 h-full bg-gradient-to-br from-emerald-50 via-cyan-50 to-blue-50 shadow-2xl transform transition-all duration-300 ease-in-out ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full relative overflow-hidden">
          {/* Decorative bg */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-100 via-cyan-100 to-blue-100 rounded-full transform translate-x-16 -translate-y-16 opacity-40"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-cyan-100 via-blue-100 to-emerald-100 rounded-full transform -translate-x-12 translate-y-12 opacity-40"></div>

          {/* Header */}
          <div className="px-6 py-6 border-b border-cyan-100 relative">
            <div className="flex items-center space-x-3 mb-3">
              <div className="bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600 rounded-lg p-2">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Admin-Pannel</h2>
            </div>
            <p className="text-sm text-gray-600">Manage your attendance system</p>
            <div className="mt-3 h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600 rounded-full w-16"></div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 px-4 py-6 space-y-3 relative">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path;
              return (
                <div key={item.id} className="relative">
                  <button
                    onClick={() => handleNavigation(item.path)}
                    className={`
                      w-full flex items-center px-4 py-3 text-left rounded-xl transition-all duration-300 group relative overflow-hidden
                      ${isActive
                        ? "bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600 text-white shadow-lg transform scale-105"
                        : `text-gray-700 ${item.hoverColor} hover:text-gray-900 hover:shadow-md hover:transform hover:scale-102`}
                    `}
                  >
                    <div
                      className={`
                        relative rounded-lg p-2 mr-3 transition-all duration-300
                       
                         
                          ${item.gradient} bg-opacity-15 group-hover:bg-opacity-25}
                      `}
                    >
                      <Icon
                        className={`h-5 w-5 transition-all duration-300 ${
                          isActive ? "text-white" : "text-gray-600 group-hover:text-gray-700"
                        }`}
                      />
                    </div>
                    <span className="font-medium text-base flex-1">{item.label}</span>
                    <ChevronRight
                      className={`
                        h-4 w-4 transition-all duration-300
                        ${isActive
                          ? "text-white opacity-100 transform translate-x-0"
                          : "text-gray-400 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0"}
                      `}
                    />
                    {isActive && (
                      <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-white rounded-r-full"></div>
                    )}
                  </button>
                </div>
              );
            })}
          </nav>

          {/* Logout Button */}
          <div className="px-4 py-4 border-t border-cyan-100 mt-auto relative">
            <button
              onClick={handleLogoutClick}
              className="w-full flex items-center px-4 py-3 text-left rounded-xl transition-all duration-300 group text-red-600 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 hover:text-red-700 hover:shadow-md hover:transform hover:scale-102"
            >
              <div className="bg-red-100 rounded-lg p-2 mr-3 group-hover:bg-red-200 transition-all duration-300">
                <LogOut className="h-5 w-5 flex-shrink-0 text-red-500 group-hover:text-red-600 transition-all duration-300" />
              </div>
              <span className="font-medium text-base flex-1">Logout</span>
              <ChevronRight className="h-4 w-4 text-red-400 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300" />
            </button>
          </div>
        </div>
      </div>

      {/* Logout Confirmation */}
      {showLogoutDialog && (
        <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-60 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 transform transition-all animate-in fade-in duration-300">
            <div className="p-6 text-center">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-r from-red-100 to-pink-100 mb-4">
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Logout</h3>
              <p className="text-sm text-gray-600 mb-6">
                Are you sure you want to logout? You will be redirected to the login page.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowLogoutDialog(false)}
                  className="flex-1 px-6 py-3 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-xl hover:bg-gray-200 transition-all duration-200 hover:transform hover:scale-105"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogoutConfirm}
                  className="flex-1 px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-red-500 to-red-600 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-200 hover:transform hover:scale-105 shadow-lg"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;
