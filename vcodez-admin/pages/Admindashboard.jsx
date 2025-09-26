import React from 'react';
import { Users, UserCheck, Calendar, TrendingUp, User, Plus, X, Trash2, Globe, Cog, Filter, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import AdminSidebar from './Navigationbar';
import axios from 'axios';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import dayjs from "dayjs";

const DashboardOverview = () => {
const [trainers, setTrainers] = useState([]);
  const [activetrainers, setActivetrainers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [studentdetails, setStudentdetails] = useState([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  
  // Domain management state
  const [showDomainModal, setShowDomainModal] = useState(false);
  const [domains, setDomains] = useState([]);
  const [newDomain, setNewDomain] = useState('');
  const [recentactivities, setrecentactivities] = useState([]);
  const [activitydates, setactivitydates] = useState([]);

  // Today's formatted date
  const formattedDate = dayjs().format("D/M/YYYY");
  const [selecteddate, setselecteddates] = useState('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  // Color palette for activities
  const activityColors = [
    { bg: 'bg-cyan-50', border: 'border-l-cyan-500', dot: 'bg-cyan-500', text: 'text-cyan-900', accent: 'text-cyan-600' },
    { bg: 'bg-green-50', border: 'border-l-green-400', dot: 'bg-green-400', text: 'text-green-900', accent: 'text-green-600' },
    { bg: 'bg-blue-50', border: 'border-l-blue-500', dot: 'bg-blue-500', text: 'text-blue-900', accent: 'text-blue-600' }
  ];

  // Function to get color
  const getActivityColor = (activity, index) => {
    if (activity.trainer_id) {
      const trainerIndex = activity.trainer_id.charCodeAt(activity.trainer_id.length - 1) % activityColors.length;
      return activityColors[trainerIndex];
    }
    return activityColors[index % activityColors.length];
  };
  
  // Function to get unique dates from activitydates
  const getUniqueDates = () => {
  const uniqueDates = [...new Set(activitydates)];

  // Exclude today's date if it's already present
  const filteredDates = uniqueDates.filter(date => date !== formattedDate);

  return filteredDates.sort((a, b) => new Date(b) - new Date(a));
};
  // ✅ Filtering only (no API calls here)
  const getFilteredActivities = () => {
    if (!selecteddate) {
      return recentactivities;
    }
    return recentactivities;
  };

  // Pagination functions
  const getPaginatedActivities = () => {
    const filteredActivities = getFilteredActivities();
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredActivities.slice(startIndex, endIndex);
  };

  const getTotalPages = () => {
    const filteredActivities = getFilteredActivities();
    return Math.ceil(filteredActivities.length / itemsPerPage);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  // Reset to first page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selecteddate]);

  // Function to fetch domains from server
  const fetchDomains = async () => {
    try {
      const response = await axios.post('http://localhost:5000/getdomains');
      setDomains(response.data.domains);
    } catch (error) {
      console.error('Error fetching domain details:', error);
      toast.error('Failed to load domains. Please refresh the page.');
    }
  };

  // Domain management functions
  const addDomain = async () => {
    if (newDomain.trim()) {
      const randomNumber = Math.floor(Math.random() * 1000000);
      const vcdCode = `VCD${randomNumber.toString().padStart(6, '0')}`;
      try {
        const response = await axios.post('http://localhost:5000/adddomains', {
          domain_id: vcdCode,
          domain: newDomain
        });
        if (response.data.message === "Domain add successfully") {
          toast.success("Domain added successfully");
          setNewDomain('');
          await fetchDomains();
        }
      } catch (error) {
        console.log("error:", error);
        toast.error("Error in adding the domain");
      }
    }
  };

  const deleteDomain = async (domain_id) => {
    try {
      const response = await axios.post('http://localhost:5000/deletedomain', {
        domain_id: domain_id
      });
      if (response.data.message === "Domain deleted successfully") {
        toast.success('Domain deleted successfully!');
        await fetchDomains();
      }
    } catch (error) {
      console.log("error:", error);
      toast.error("Error in deleting the domain");
    }
  };

  const stats = [
    {
      title: 'Total Trainers',
      value: trainers.length,
      icon: Users,
      iconColor: 'bg-blue-500',
    },
    {
      title: 'Active Trainers',
      value: activetrainers.length,
      icon: UserCheck,
      iconColor: 'bg-green-500',
    },
    {
      title: 'Total Batches',
      value: batches.length,
      icon: Calendar,
      iconColor: 'bg-green-500',
    },
    {
      title: 'Total Students',
      value: studentdetails.length,
      icon: User,
      iconColor: 'bg-green-500',
    },
  ];

  useEffect(() => {
    const getTrainerDetails = async () => {
      try {
        const response = await axios.post('http://localhost:5000/gettrainerdetails');
        setTrainers(response.data.trainer);
        const totalactivetrainers = response.data.trainer.filter(trainer => trainer.status === "active");
        setActivetrainers(totalactivetrainers);
      } catch (error) {
        console.error('Error fetching trainer details:', error);
        toast.error('Failed to load trainer data. Please refresh the page.');
      }
    };
    getTrainerDetails();
  }, []);

  useEffect(() => {
    fetchDomains();
  }, []);

  useEffect(() => {
    const getBatchDetails = async () => {
      try {
        const response = await axios.post('http://localhost:5000/getbatchesdetails');
        setBatches(response.data.batches);
      } catch (error) {
        console.error('Error fetching batches details:', error);
        toast.error('Failed to load batch data. Please refresh the page.');
      }
    };
    getBatchDetails();
  }, []);

  useEffect(() => {
    const getStudentDetails = async () => {
      try {
        const response = await axios.post('http://localhost:5000/getstudents');
        setStudentdetails(response.data.students);
        if (!isDataLoaded) {
          setIsDataLoaded(true);
        }
      } catch (error) {
        console.error('Error fetching students details:', error);
        toast.error('Failed to load student data. Please refresh the page.');
      }
    };
    getStudentDetails();
  }, [isDataLoaded]);

  // Get all activities dates (for dropdown)
  const recentActivities = async () => {
    try {
      const response = await axios.post("http://localhost:5000/getactivities")
      if (response.data.activities) {
        setactivitydates(response.data.activities.map((activity) => (
          activity.changes_date
        )))
      }
    } catch (error) {
      console.log(error)
    }
  }

  // ✅ Call gettodayactivity only when selecteddate changes
    const gettodayactivity = async () => {
      try {
        const response = await axios.post("http://localhost:5000/getselectedactivities", { selecteddate })
        if (response.data.activities) {
          setrecentactivities(response.data.activities)
        }
      } catch (error) {
        toast.error("Error in getting the trainers activities")
      }
    }
      useEffect(() => {

    gettodayactivity();
  }, [selecteddate]);

  useEffect(() => {
    gettodayactivity()
    recentActivities();
  }, []);
  return (
    <>
      <AdminSidebar />
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-blue-50 p-8 relative overflow-hidden">
        {/* Animated Background Elements from Loading Screen */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-20 w-32 h-32 bg-emerald-200 rounded-full opacity-20 animate-pulse"></div>
          <div className="absolute top-10 right-32 w-24 h-24 bg-cyan-500 rounded-full opacity-30 animate-bounce" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-32 left-32 w-28 h-28 bg-blue-500 rounded-full opacity-25 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute bottom-20 right-20 w-20 h-20 bg-emerald-300 rounded-full opacity-20 animate-bounce" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Header with Domain Management Button */}
          <div className="mb-8 animate-fadeIn flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
              <p className="text-gray-600">Monitor your attendance management system at a glance</p>
            </div>
            <button
              onClick={() => setShowDomainModal(true)}
              className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg shadow-sm transition-all duration-300 hover:-translate-y-1"
            >
              <Cog className="h-5 w-5" />
              <span>Manage Domains</span>
            </button>
          </div>

          {/* Stats Grid - 4 cards in a row with enhanced hover effects */}
          <div className="grid lg:grid-cols-4 md:grid-cols-3 gap-6 mb-8 grid-cols-1">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={stat.title} 
                  className="group bg-white/70 backdrop-blur-sm rounded-lg p-6 shadow-sm border border-white/30 hover:shadow-lg hover:-translate-y-2 hover:scale-105 transition-all duration-300 animate-slideInUp cursor-pointer"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600 mb-2 group-hover:text-gray-700 transition-colors duration-300">{stat.title}</p>
                      <p className="text-3xl font-bold text-gray-900 mb-1 group-hover:text-gray-800 transition-colors duration-300">{stat.value}</p>
                    </div>
                    <div className={`p-3 rounded-full ${stat.iconColor} group-hover:scale-110 transition-all duration-300 group-hover:shadow-lg`}>
                      <Icon className="h-6 w-6 text-white group-hover:scale-110 transition-transform duration-300" />
                    </div>
                  </div>
                  
                  {/* Optional: Add a subtle glow effect on hover */}
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-400 to-emerald-400 opacity-0 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              );
            })}
          </div>

          {/* Bottom Section */}
          <div className="grid gap-8">
            {/* Recent Activity with Pagination */}
            <div className="bg-white/70 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 animate-slideInLeft">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
                    <p className="text-sm text-gray-500">Latest actions in your system</p>
                  </div>
                  
                  {/* Date Filter Dropdown */}
                  <div className="flex items-center space-x-2">
                    <Filter className="h-4 w-4 text-gray-500" />
                    <select
                      value={selecteddate}
                      onChange={(e) => setselecteddates(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm bg-white"
                    >
                      <option value="">Today</option>
                      {getUniqueDates().map((date, index) => (
                        <option key={index} value={date}>
                          {date}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                
                {/* Show selected filter info */}
                {selecteddate && (
                  <div className="flex items-center space-x-2 mt-2">
                    <span className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                      Filtered by: {selecteddate}
                    </span>
                    <button
                      onClick={() => setselecteddates('')}
                      className="text-xs text-gray-500 hover:text-gray-700 underline"
                    >
                      Back to today
                    </button>
                  </div>
                )}
              </div>
              
              <div className="p-6">
                {/* Activities List - MODIFIED WITH COLORS */}
                <div className="space-y-4 mb-6">
                  {getPaginatedActivities().length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">
                        {selecteddate ? 'No activities found for the selected date.' : 'No recent activities available.'}
                      </p>
                    </div>
                  ) : (
                    getPaginatedActivities().map((activity, index) => {
                      const colors = getActivityColor(activity, index);
                      return (
                        <div 
                          key={index} 
                          className={`flex items-start space-x-3 ${colors.bg} ${colors.border} border-l-4 p-4 rounded-lg transition-all duration-200 animate-fadeInStagger hover:shadow-md`}
                          style={{ animationDelay: `${600 + index * 150}ms` }}
                        >
                          <div className={`w-3 h-3 ${colors.dot} rounded-full mt-1 flex-shrink-0 animate-pulse shadow-sm`}></div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${colors.text}`}>{activity.changes}</p>
                            <p className={`text-sm ${colors.accent} font-medium`}>
                              {trainers.find((t) => t.trainer_id === activity.trainer_id)?.trainer_name || "Trainer not found"}
                            </p>
                            <div className="flex items-center space-x-1 mt-2">
                              <Calendar className="h-3 w-3 text-gray-400" />
                              <p className="text-xs text-gray-500">
                                {activity.changes_date}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3 text-gray-400" />
                            <span className="text-xs text-gray-500 flex-shrink-0">
                              {activity.changes_time}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Pagination Controls */}
                {getFilteredActivities().length > 0 && (
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    {/* Pagination Info */}
                    <div className="flex items-center space-x-2">
                      <p className="text-sm text-gray-500">
                        Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, getFilteredActivities().length)} of {getFilteredActivities().length} activities
                        {selecteddate === formattedDate ? ' for today' : selecteddate && selecteddate.trim() !== '' ? ` for ${selecteddate}` : ''}
                      </p>
                    </div>

                    {/* Pagination Buttons */}
                    {getTotalPages() > 1 && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage === 1}
                          className="flex items-center px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                        >
                          <ChevronLeft className="h-4 w-4 mr-1" />
                          Previous
                        </button>

                        <button
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === getTotalPages()}
                          className="flex items-center px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                        >
                          Next
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Domain Management Modal */}
        {showDomainModal && (
          <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn backdrop-blur-sm">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 animate-slideInUp">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Manage Domains</h2>
                <button
                  onClick={() => setShowDomainModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Add Domain Section */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Add New Domain
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addDomain()}
                    placeholder="Enter the domain"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                  <button
                    onClick={addDomain}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors duration-200 flex items-center space-x-1"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Domains List */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  Current Domains ({domains.length})
                </h3>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {domains.length === 0 ? (
                    <p className="text-gray-500 text-sm italic">No domains added yet</p>
                  ) : (
                    domains.map((domain, index) => (
                      <div
                        key={domain.domain_id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                      >
                        <div className="flex flex-col">
                          <span className="text-gray-900 font-medium">{domain.domain}</span>
                        </div>
                        <button
                          onClick={() => deleteDomain(domain.domain_id)}
                          className="text-red-500 hover:text-red-700 transition-colors duration-200"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Close Button */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowDomainModal(false)}
                  className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded-lg transition-colors duration-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Custom CSS for subtle animations */}
        <style jsx>{`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes slideInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes slideInLeft {
            from {
              opacity: 0;
              transform: translateX(-30px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          @keyframes fadeInStagger {
            from {
              opacity: 0;
              transform: translateX(-10px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          @keyframes float {
            0%, 100% { 
              transform: translateY(0px) rotate(0deg); 
            }
            50% { 
              transform: translateY(-15px) rotate(2deg); 
            }
          }

          .animate-fadeIn {
            animation: fadeIn 0.6s ease-out;
          }

          .animate-slideInUp {
            animation: slideInUp 0.5s ease-out both;
          }

          .animate-slideInLeft {
            animation: slideInLeft 0.7s ease-out 0.4s both;
          }

          .animate-fadeInStagger {
            animation: fadeInStagger 0.4s ease-out both;
          }

          .animate-float {
            animation: float 4s ease-in-out infinite;
          }
        `}</style>
      </div>
    </>
  );
};

export default DashboardOverview;