import React, { useState, useEffect } from 'react';
import { Mail, User, Lock, Building, ChevronDown, X, Eye, EyeOff, Shield } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { auth, db } from './firebase';
import { doc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import axios from 'axios';
import AdminSidebar from './Navigationbar';
import { toast } from 'react-toastify';

export default function VCodezSignUp() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1); // 1: Details, 2: OTP, 3: Password
    const [registerData, setRegisterData] = useState({ 
        email: '', 
        password: '', 
        name: '', 
        domains: []
    });
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [domains, setDomains] = useState([]);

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

    const addDomain = (domainObj) => {
        // Check if domain is already selected by comparing domain names
        const isAlreadySelected = registerData.domains.some(
            selectedDomain => selectedDomain.domain === domainObj.domain
        );
        
        if (!isAlreadySelected) {
            setRegisterData({
                ...registerData,
                domains: [...registerData.domains, domainObj]
            });
        }
        setIsDropdownOpen(false);
    };

    const removeDomain = (domainToRemove) => {
        setRegisterData({
            ...registerData,
            domains: registerData.domains.filter(domain => domain.domain !== domainToRemove.domain)
        });
    };

    const checkTrainerIdExists = async (trainer_id) => {
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("trainer_id", "==", trainer_id));
        const querySnapshot = await getDocs(q);
        return !querySnapshot.empty;
    };

    const generateTrainerId = async () => {
        const generateRandomId = () => {
            const randomNum = Math.floor(Math.random() * 1000);
            return `VCT${String(randomNum).padStart(3, "0")}`;
        };
        let trainer_id = generateRandomId();
        let exists = await checkTrainerIdExists(trainer_id);
        while (exists) {
            trainer_id = generateRandomId();
            exists = await checkTrainerIdExists(trainer_id);
        }
        return trainer_id;
    };

    // Handle OTP input
    const handleOtpChange = (index, value) => {
        if (value.length <= 1 && /^\d*$/.test(value)) {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);
            
            // Auto-focus next input
            if (value && index < 5) {
                const nextInput = document.getElementById(`otp-${index + 1}`);
                if (nextInput) nextInput.focus();
            }
        }
    };

    // Handle backspace in OTP
    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    // Send OTP
    const sendOTP = async () => {
        if (!registerData.email || !registerData.name || registerData.domains.length === 0) {
            toast.error('Please fill in all required fields and select at least one domain');
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post('http://localhost:5000/send-otp', {
                email: registerData.email,
                name: registerData.name
            });

            if (response.data.success) {
                setOtpSent(true);
                setCurrentStep(2);
                toast.success('OTP sent to your email address');
            } else {
                toast.error('Failed to send OTP. Please try again.');
            }
        } catch (error) {
            console.error("OTP sending error:", error);
            toast.error('Failed to send OTP. Please try again.');
        }
        setIsLoading(false);
    };

    // Verify OTP
    const verifyOTP = async () => {
        const otpString = otp.join('');
        if (otpString.length !== 6) {
            toast.warning('Please enter complete 6-digit OTP');
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post('http://localhost:5000/verify-otp', {
                email: registerData.email,
                otp: otpString
            });

            if (response.data.success) {
                setCurrentStep(3);
                toast.success('Email verified successfully!');
            } else {
                toast.error('Invalid OTP. Please try again.');
                setOtp(['', '', '', '', '', '']);
            }
        } catch (error) {
            console.error("OTP verification error:", error);
            toast.error('OTP verification failed. Please try again.');
        }
        setIsLoading(false);
    };

    // Final Registration
    const handleRegister = async (e) => {
        e.preventDefault();
        if (!registerData.password) {
            toast.warning('Please enter a password');
            return;
        }

        setIsLoading(true);
        try {
            await createUserWithEmailAndPassword(auth, registerData.email, registerData.password);
            const user = auth.currentUser;
            const trainer_id = await generateTrainerId();
            
            // Extract domain names for storage
            const domainNames = registerData.domains.map(d => d.domain);
            
            await setDoc(doc(db, "users", user.uid), {
                trainer_id: trainer_id,
                trainer_name: registerData.name,
                trainer_email: registerData.email,
                status: 'active',
                role: 'trainer'
            });

            await axios.post('http://localhost:5000/trainerdetails', {
                trainer_id: trainer_id,
                trainer_name: registerData.name,
                trainer_email: registerData.email,
                trainer_domains: domainNames,
            });

            toast.success('Registration successful!');
            setRegisterData({ email: '', password: '', name: '', domains: [] });
            setOtp(['', '', '', '', '', '']);
            setCurrentStep(1);
            // navigate to appropriate page
        } catch(error) {
            console.error("Registration error:", error);
            if (error.code === 'auth/email-already-in-use') {
                toast.error('Email address is already registered');
            } else if (error.code === 'auth/weak-password') {
                toast.error('Password should be at least 6 characters');
            } else if (error.code === 'auth/invalid-email') {
                toast.error('Please enter a valid email address');
            } else {
                toast.error('Registration failed. Please try again.');
            }
        }
        setIsLoading(false);
    };

    const renderStepContent = () => {
        switch(currentStep) {
            case 1:
                return (
                    <>
                        {/* Name */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                                <User className="w-4 h-4" />
                                <span>Full Name</span>
                            </label>
                            <input
                                type="text"
                                placeholder="Enter trainer full name"
                                value={registerData.name}
                                onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                                required
                                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>

                        {/* Domains */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                                <Building className="w-4 h-4" />
                                <span>Domains</span>
                            </label>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl flex items-center justify-between bg-white"
                                >
                                    <span className="text-slate-500">
                                        {registerData.domains.length > 0 
                                            ? `${registerData.domains.length} domain(s) selected`
                                            : "Select domains"
                                        }
                                    </span>
                                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {isDropdownOpen && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                                        {domains
                                            .filter(domainObj => !registerData.domains.some(selected => selected.domain === domainObj.domain))
                                            .map((domainObj, idx) => (
                                                <button
                                                    key={domainObj.domain_id || idx}
                                                    type="button"
                                                    onClick={() => addDomain(domainObj)}
                                                    className="w-full px-4 py-2 text-left hover:bg-slate-50 focus:outline-none"
                                                >
                                                    {domainObj.domain}
                                                </button>
                                            ))
                                        }
                                        {domains.filter(domainObj => !registerData.domains.some(selected => selected.domain === domainObj.domain)).length === 0 && (
                                            <div className="px-4 py-2 text-slate-500 text-sm">All domains selected</div>
                                        )}
                                    </div>
                                )}
                            </div>
                            {/* Selected domains */}
                            {registerData.domains.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {registerData.domains.map((domainObj, idx) => (
                                        <div key={domainObj.domain_id || idx} className="flex items-center space-x-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
                                            <span>{domainObj.domain}</span>
                                            <X className="w-3 h-3 cursor-pointer" onClick={() => removeDomain(domainObj)} />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                                <Mail className="w-4 h-4" />
                                <span>Email</span>
                            </label>
                            <input
                                type="email"
                                placeholder="example@mail.com"
                                value={registerData.email}
                                onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                                required
                                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>

                        {/* Send OTP Button */}
                        <button
                            type="button"
                            onClick={sendOTP}
                            disabled={isLoading}
                            className={`w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-medium py-3 rounded-xl transition-all duration-300 ${isLoading ? 'opacity-60 cursor-not-allowed' : 'hover:from-blue-700 hover:to-cyan-700'}`}
                        >
                            {isLoading ? 'Sending OTP...' : 'Send Verification Code'}
                        </button>
                    </>
                );

            case 2:
                return (
                    <>
                        <div className="text-center mb-6">
                            <Shield className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                            <h3 className="text-lg font-semibold text-slate-800 mb-2">Verify Your Email</h3>
                            <p className="text-sm text-slate-600">
                                We've sent a 6-digit code to <strong>{registerData.email}</strong>
                            </p>
                        </div>

                        {/* OTP Input */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 text-center block">
                                Enter Verification Code
                            </label>
                            <div className="flex justify-center space-x-2">
                                {otp.map((digit, index) => (
                                    <input
                                        key={index}
                                        id={`otp-${index}`}
                                        type="text"
                                        maxLength="1"
                                        value={digit}
                                        onChange={(e) => handleOtpChange(index, e.target.value)}
                                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                        className="w-12 h-12 text-center text-xl font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Verify OTP Button */}
                        <button
                            type="button"
                            onClick={verifyOTP}
                            disabled={isLoading}
                            className={`w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium py-3 rounded-xl transition-all duration-300 ${isLoading ? 'opacity-60 cursor-not-allowed' : 'hover:from-green-700 hover:to-emerald-700'}`}
                        >
                            {isLoading ? 'Verifying...' : 'Verify Code'}
                        </button>

                        {/* Resend OTP */}
                        <button
                            type="button"
                            onClick={sendOTP}
                            className="w-full text-blue-600 hover:text-blue-700 text-sm font-medium py-2 transition-colors"
                        >
                            Didn't receive code? Resend
                        </button>
                    </>
                );

            case 3:
                return (
                    <>
                        <div className="text-center mb-6">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Mail className="w-6 h-6 text-green-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-2">Email Verified!</h3>
                            <p className="text-sm text-slate-600">
                                Now set up your password to complete registration
                            </p>
                        </div>

                        {/* Password */}
                        <div className="space-y-2 relative">
                            <label className="text-sm font-medium text-slate-700 flex items-center space-x-2">
                                <Lock className="w-4 h-4" />
                                <span>Password</span>
                            </label>
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={registerData.password}
                                onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                                required
                                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all pr-10"
                            />
                            <div 
                                className="absolute right-3 top-9 cursor-pointer" 
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff className="w-5 h-5 text-slate-400"/> : <Eye className="w-5 h-5 text-slate-400"/>}
                            </div>
                        </div>

                        {/* Register Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-medium py-3 rounded-xl transition-all duration-300 ${isLoading ? 'opacity-60 cursor-not-allowed' : 'hover:from-blue-700 hover:to-cyan-700'}`}
                        >
                            {isLoading ? 'Creating Account...' : 'Complete Registration'}
                        </button>
                    </>
                );

            default:
                return null;
        }
    };

    return (
        <>
            <AdminSidebar />
            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-blue-50 relative overflow-hidden flex items-center justify-center p-6">
                {/* Animated Background */}
                <div className="absolute inset-0">
                    <div className="absolute top-20 left-20 w-32 h-32 bg-emerald-200 rounded-full opacity-20 animate-pulse"></div>
                    <div className="absolute top-40 right-32 w-24 h-24 bg-cyan-200 rounded-full opacity-30 animate-bounce" style={{ animationDelay: '1s' }}></div>
                    <div className="absolute bottom-32 left-32 w-28 h-28 bg-blue-200 rounded-full opacity-25 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                    <div className="absolute bottom-20 right-20 w-20 h-20 bg-emerald-300 rounded-full opacity-20 animate-bounce" style={{ animationDelay: '2s' }}></div>
                </div>

                {/* Form Container */}
                <div className="relative z-10 w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 p-8">
                    {/* Progress Indicator */}
                    <div className="flex justify-center mb-6">
                        <div className="flex space-x-2">
                            <div className={`w-3 h-3 rounded-full ${currentStep >= 1 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
                            <div className={`w-3 h-3 rounded-full ${currentStep >= 2 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
                            <div className={`w-3 h-3 rounded-full ${currentStep >= 3 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">
                        {currentStep === 1 && "Create Trainer Account"}
                        {currentStep === 2 && "Verify Email"}
                        {currentStep === 3 && "Set Password"}
                    </h2>

                    <form className="space-y-6" onSubmit={handleRegister}>
                        {renderStepContent()}
                    </form>
                </div>

                {/* Custom Animations */}
                <style jsx>{`
                    @keyframes float {
                        0%, 100% { transform: translateY(0px) rotate(0deg); }
                        50% { transform: translateY(-20px) rotate(5deg); }
                    }
                    .animate-float {
                        animation: float 3s ease-in-out infinite;
                    }
                `}</style>
            </div>
        </>
    );
}