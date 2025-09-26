import React, { useState, useEffect } from 'react';
import { Search, Edit, Trash2, Mail, Phone, UserPlus, X, ChevronDown } from 'lucide-react';
import AdminSidebar from './Navigationbar';
import axios from 'axios'
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { doc, updateDoc } from "firebase/firestore";
import { db } from "./firebase"; // your firebase config
import { collection, getDocs } from "firebase/firestore";


// Main Trainer Management Component
const TrainerManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [batches, setBatches] = useState([])
  const [trainers, setTrainers] = useState([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [selectedbatches, setselectedbatches] = useState([])
  const [selectedTrainerDomains, setSelectedTrainerDomains] = useState([]);
  const [newDomain, setNewDomain] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [domains, setDomains] = useState([])
const [trainersFromFirebase, setTrainersFromFirebase] = useState([]);

useEffect(() => {
  const fetchAllTrainers = async () => {
    try {
      const usersRef = collection(db, "users");
      const querySnapshot = await getDocs(usersRef);

      // Map and filter users whose role is "trainer"
      const trainersData = querySnapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .filter((user) => user.role === "trainer");

      setTrainersFromFirebase(trainersData);
      console.log("Fetched Trainers:", trainersData);
    } catch (error) {
      console.error("Error fetching trainers:", error);
    }
  };

  fetchAllTrainers();
}, []);

  const navigate = useNavigate()

  const filteredTrainers = trainers.filter(trainer =>
    trainer.trainer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trainer.trainer_email.toLowerCase().includes(searchTerm.toLowerCase())
  );
console.log("from firebase:",trainersFromFirebase)
  const handleStatusToggle = async (trainerId, newStatus) => {
    try {
      const response = await axios.post("http://localhost:5000/edittrainerdetails", {
        trainer_id: trainerId,
        status: newStatus
      });

      if (response.data.message === "Trainer status changed successfully") {
        setTrainers(prevTrainers =>
          prevTrainers.map(trainer =>
            trainer.trainer_id === trainerId
              ? { ...trainer, status: newStatus }
              : trainer
          )
        );
              const firebaseTrainer = trainersFromFirebase.find(trainer => 
        trainer.trainer_id === trainerId || trainer.id === trainerId
      );

      if (firebaseTrainer) {
        // Update the trainer's status in Firebase
        const trainerDocRef = doc(db, "users", firebaseTrainer.id);
        await updateDoc(trainerDocRef, {
          status: newStatus
        });

        // Update local Firebase trainers state
        setTrainersFromFirebase(prevTrainers =>
          prevTrainers.map(trainer =>
            trainer.id === firebaseTrainer.id
              ? { ...trainer, status: newStatus }
              : trainer
          )
        );

        console.log(`Firebase trainer ${firebaseTrainer.id} status updated to ${newStatus}`);
      } else {
        console.warn(`No Firebase trainer found with trainer_id: ${trainerId}`);
      }

        toast.success(`Trainer status changed to ${newStatus} successfully!`);
      }
    } catch (error) {
      console.log("error:", error);
      toast.error("Failed to change trainer status. Please try again.");
    }
  };

  // Handle opening edit modal
  const handleEditTrainer = (trainer) => {
    setSelectedTrainer(trainer)
    setselectedbatches(batches.filter((b) => b.trainer_id === trainer.trainer_id))
    setSelectedTrainerDomains([...trainer.trainer_domains] || []);
    setIsEditModalOpen(true);
    setIsDropdownOpen(false);
    setNewDomain("");
    toast.info(`Editing trainer: ${trainer.trainer_name}`);
  };

  // Handle closing edit modal
  const handleCloseModal = () => {
    setIsEditModalOpen(false);
    setSelectedTrainer(null);
    setSelectedTrainerDomains([]);
    setIsDropdownOpen(false);
    setNewDomain("");
  };

  // Updated Handle domain deletion with visual update and correct toast
  const handleDeleteDomain = async (domain, trainer_id) => {
    try {
      const response = await axios.post("http://localhost:5000/deletetrainerdomains", {
        trainer_id: trainer_id,
        trainer_domains: domain
      });

      if (response.data.message === "Domain deleted successfully") {
        // Update selectedTrainerDomains state
        setSelectedTrainerDomains(prevDomains => prevDomains.filter(d => d !== domain));

        // Update global trainers state
        setTrainers(prevTrainers =>
          prevTrainers.map(trainer =>
            trainer.trainer_id === trainer_id
              ? { ...trainer, trainer_domains: trainer.trainer_domains.filter(d => d !== domain) }
              : trainer
          )
        );

        // Update selectedTrainer object
        setSelectedTrainer(prev => ({
          ...prev,
          trainer_domains: prev.trainer_domains.filter(d => d !== domain)
        }));

        toast.success(`Domain removed successfully!`);
      }
    } catch (error) {
      console.log("error: ", error);
      toast.error("Failed to remove domain. Please try again.");
    }
  };

  // Handle batch assignment toggle
  const handleBatchToggle = async (batchId, status) => {
    try {
      const response = await axios.post("http://localhost:5000/editbatchesdetails", {
        batch_id: batchId,
        status: status
      })

      if (response.data.message === "batch status updated successfully") {
        setselectedbatches(prevbatches =>
          prevbatches.map(batch =>
            batch.batch_id === batchId
              ? { ...batch, status: status }
              : batch
          )
        );
        setBatches(prevBatches =>
          prevBatches.map(batch =>
            batch.batch_id === batchId
              ? { ...batch, status: status }
              : batch
          )
        );
        toast.success(`Batch status updated to ${status} successfully!`);
      }
    } catch (error) {
      console.log("error: ", error)
      toast.error("Failed to update batch status. Please try again.");
    }
  };

  // Handle saving batch assignments
  const handleSaveBatchAssignments = async () => {
    toast.info("Changes saved successfully!");
    handleCloseModal();
  };

  // Temporary Add Trainer handler
  const handleAddTrainer = () => {
    navigate("/signup")
  };

  useEffect(() => {
    const getTrainerDetails = async () => {
      try {
        const response = await axios.post('http://localhost:5000/gettrainerdetails');
        setTrainers(response.data.trainer);
      } catch (error) {
        console.error('Error fetching trainer details:', error);
        toast.error("Failed to load trainer data. Please refresh the page.");
      }
    };
    getTrainerDetails();
  }, []);

  useEffect(() => {
    const getBatchDetails = async () => {
      try {
        const response = await axios.post('http://localhost:5000/getbatchesdetails');
        setBatches(response.data.batches)
      } catch (error) {
        console.error('Error fetching batches details:', error);
        toast.error("Failed to load batch data. Please refresh the page.");
      }
    };
    getBatchDetails();
  }, []);

  const getBatchDetails = (batchId) => {
    return batches.find((b) => b.batch_id === batchId);
  };

  // Handle domain selection from dropdown
  const handleDomainSelect = (domain) => {
    setNewDomain(domain);
    setIsDropdownOpen(false);
  };

  // Updated function to filter domains from API data instead of hardcoded array
  const getFilteredDomains = () => {
    return domains
      .map(domainObj => domainObj.domain) // Extract domain names from the domain objects
      .filter(domainName =>
        !selectedTrainerDomains.includes(domainName) &&
        domainName.toLowerCase().includes(newDomain.toLowerCase())
      );
  };

  const handleAddDomain = async (trainer_id) => {
    if (!newDomain.trim()) {
      toast.error("Please enter or select a domain before adding.");
      return;
    }

    if (selectedTrainerDomains.includes(newDomain.trim())) {
      toast.error("This domain is already assigned to the trainer.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:5000/addtrainerdomains", {
        trainer_id: trainer_id,
        trainer_domain: newDomain
      });

      if (response.data.message === "Domain added successfully") {
        setSelectedTrainerDomains(prev => [...prev, newDomain.trim()]);
        setTrainers(prevTrainers =>
          prevTrainers.map(trainer =>
            trainer.trainer_id === trainer_id
              ? { ...trainer, trainer_domains: [...trainer.trainer_domains, newDomain.trim()] }
              : trainer
          )
        );

        toast.success(`Domain added successfully!`);
        setNewDomain("");
        setIsDropdownOpen(false);
      }
    } catch (error) {
      console.error("Error adding domain:", error);
      toast.error("Failed to add domain. Please try again.");
    }
  };

  // Fetch domains from API
  const fetchDomains = async () => {
    try {
      const response = await axios.post('http://localhost:5000/getdomains');
      setDomains(response.data.domains);
    } catch (error) {
      console.error('Error fetching domain details:', error);
      toast.error('Failed to load domains. Please refresh the page.');
    }
  };

  useEffect(() => {
    fetchDomains();
  }, []);

  return (
    <>
      <AdminSidebar />

      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-blue-50 p-8 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-20 w-32 h-32 bg-emerald-200 rounded-full opacity-20 animate-pulse"></div>
          <div className="absolute top-10 right-32 w-24 h-24 bg-cyan-500 rounded-full opacity-30 animate-bounce" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-32 left-32 w-28 h-28 bg-blue-500 rounded-full opacity-25 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute bottom-20 right-20 w-20 h-20 bg-emerald-300 rounded-full opacity-20 animate-bounce" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10 space-y-8">
          <div className="flex justify-between items-center animate-fadeIn">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Trainer Management</h2>
              <p className="text-gray-600">Manage trainer accounts and permissions</p>
            </div>

            <button
              onClick={handleAddTrainer}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all"
            >
              <UserPlus className="h-4 w-4" />
              Add Trainer
            </button>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6 animate-slideInUp">
            <div className="flex gap-4 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search trainers by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrainers.map((trainer, index) => (
              <div
                key={trainer.trainer_id}
                className="bg-white/70 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 hover:shadow-md hover:-translate-y-1 transition-all duration-300 animate-slideInUp"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{trainer.trainer_name}</h3>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${trainer.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                      }`}>
                      {trainer.status}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail className="h-4 w-4" />
                        {trainer.trainer_email}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-900 mb-2">Domain(s):</p>
                      <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                        {trainer.trainer_domains && trainer.trainer_domains.length > 0 ? (
                          trainer.trainer_domains.map((domain, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-gray-100 rounded-lg text-gray-700"
                            >
                              {domain}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-400">No domains assigned</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-900 mb-2">Batches:</p>
                      <div className="flex flex-wrap gap-1">
                        {trainer.batches && trainer.batches.length > 0 ? (
                          trainer.batches.map((batchId) => {
                            const batch = getBatchDetails(batchId);
                            return batch ? (
                              <span
                                key={batch.batch_id}
                                className={`px-2 py-1 text-xs border rounded-md ${batch.status === 'Active'
                                  ? 'border-green-300 text-green-700 bg-green-50'
                                  : 'border-gray-300 text-gray-600 bg-gray-50'
                                  }`}
                              >
                                {batch.session}-{batch.domain}
                              </span>
                            ) : (
                              <span key={batchId} className="px-2 py-1 text-xs border border-gray-300 rounded-md text-gray-600">
                                {batchId} (not found)
                              </span>
                            );
                          })
                        ) : (
                          <span className="px-2 py-1 text-xs text-gray-500 italic">
                            No batches available
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-900">Active Status</span>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={trainer.status === 'active'}
                            onChange={(e) =>
                              handleStatusToggle(trainer.trainer_id, e.target.checked ? 'active' : 'inactive')
                            }
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:h-5 after:w-5 after:rounded-full after:transition-all peer-checked:after:translate-x-full"></div>
                        </label>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditTrainer(trainer)}
                          className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
                        >
                          <Edit className="h-3 w-3" />
                          Edit
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Edit Modal */}
        {isEditModalOpen && selectedTrainer && (
          <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedTrainer.trainer_name}</h3>
                  <p className="text-sm text-gray-500">{selectedTrainer.trainer_email}</p>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                {/* Domain Management Section */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-gray-900 mb-4">Domain Management</h4>

                  {/* Add New Domain with Dropdown */}
                  <div className="mb-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          placeholder="Search or select a domain..."
                          value={newDomain}
                          onChange={(e) => {
                            setNewDomain(e.target.value);
                            setIsDropdownOpen(true);
                          }}
                          onFocus={() => setIsDropdownOpen(true)}
                          onKeyPress={(e) => e.key === 'Enter' && handleAddDomain(selectedTrainer.trainer_id)}
                          className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <button
                          type="button"
                          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                          className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
                        >
                          <ChevronDown className={`h-5 w-5 transform transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Dropdown Menu */}
                        {isDropdownOpen && (
                          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto z-10">
                            {getFilteredDomains().length > 0 ? (
                              getFilteredDomains().map((domainName, index) => (
                                <button
                                  key={index}
                                  type="button"
                                  onClick={() => handleDomainSelect(domainName)}
                                  className="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm"
                                >
                                  {domainName}
                                </button>
                              ))
                            ) : (
                              <p className="px-3 py-2 text-sm text-gray-500">No domains available</p>
                            )}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleAddDomain(selectedTrainer.trainer_id)}
                        className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                      >
                        Add Domain
                      </button>
                    </div>
                  </div>

                  {/* Display Assigned Domains */}
                  <div className="flex flex-wrap gap-2">
                    {selectedTrainerDomains.map((domain, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                      >
                        {domain}
                        <button
                          onClick={() => handleDeleteDomain(domain, selectedTrainer.trainer_id)}
                          className="ml-2 text-blue-600 hover:text-blue-800"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </span>
                    ))}
                    {selectedTrainerDomains.length === 0 && (
                      <p className="text-sm text-gray-500 italic">No domains assigned yet.</p>
                    )}
                  </div>
                </div>

                {/* Batch Management Section */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">Batch Management</h4>
                  <div className="space-y-3">
                    {selectedbatches.map((batch) => (
                      <div
                        key={batch.batch_id}
                        className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50"
                      >
                        <div>
                          <p className="font-medium text-sm text-gray-900">
                            {batch.session}-{batch.domain}
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={batch.status === "Active"}
                            onChange={(e) => handleBatchToggle(batch.batch_id, e.target.checked ? "Active" : "Inactive")}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:h-5 after:w-5 after:rounded-full after:transition-all peer-checked:after:translate-x-full"></div>
                        </label>
                      </div>
                    ))}
                    {selectedbatches.length === 0 && (
                      <p className="text-sm text-gray-500 italic">No batches assigned to this trainer.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                <button
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveBatchAssignments}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default TrainerManagement;
