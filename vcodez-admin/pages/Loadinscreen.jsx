// Enhanced Loading Component with Light Green, Light Blue, and White palette
const LoadingScreen = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-blue-50 flex items-center justify-center relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-32 h-32 bg-emerald-200 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-32 w-24 h-24 bg-cyan-200 rounded-full opacity-30 animate-bounce" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-32 left-32 w-28 h-28 bg-blue-200 rounded-full opacity-25 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute bottom-20 right-20 w-20 h-20 bg-emerald-300 rounded-full opacity-20 animate-bounce" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="text-center z-10 relative">
        {/* Main Loading Animation */}
        <div className="relative mb-8">
          {/* Outer rotating ring */}
          <div className="w-24 h-24 border-4 border-transparent border-t-emerald-400 border-r-cyan-400 rounded-full animate-spin mx-auto"></div>
          
          {/* Middle pulsing ring */}
          <div className="absolute inset-2 w-20 h-20 border-3 border-transparent border-t-blue-300 border-l-emerald-300 rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          
          {/* Inner glowing dot */}
          <div className="absolute inset-8 w-8 h-8 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full animate-pulse mx-auto shadow-lg"></div>
          
          {/* Orbiting dots */}
          <div className="absolute inset-0 w-24 h-24 mx-auto">
            <div className="absolute top-0 left-1/2 w-3 h-3 bg-emerald-400 rounded-full animate-ping transform -translate-x-1/2" style={{ animationDelay: '0s' }}></div>
            <div className="absolute top-1/2 right-0 w-3 h-3 bg-cyan-400 rounded-full animate-ping transform -translate-y-1/2" style={{ animationDelay: '0.5s' }}></div>
            <div className="absolute bottom-0 left-1/2 w-3 h-3 bg-blue-400 rounded-full animate-ping transform -translate-x-1/2" style={{ animationDelay: '1s' }}></div>
            <div className="absolute top-1/2 left-0 w-3 h-3 bg-emerald-300 rounded-full animate-ping transform -translate-y-1/2" style={{ animationDelay: '1.5s' }}></div>
          </div>
        </div>
        
        {/* Logo/Brand with gradient text */}
        <div className="mb-8">
          <h1 className="text-5xl font-extrabold bg-gradient-to-r from-emerald-600 via-cyan-600 to-blue-600 bg-clip-text text-transparent mb-3 animate-pulse">
            VCodez
          </h1>
          <div className="h-1 w-32 bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 rounded-full mx-auto mb-4 animate-pulse"></div>
          <p className="text-slate-600 text-lg font-medium">Initializing your workspace...</p>
        </div>
        
        {/* Animated Progress Bar */}
        <div className="w-80 bg-white/60 backdrop-blur-sm rounded-full h-3 mx-auto mb-6 shadow-inner border border-white/40">
          <div className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 h-3 rounded-full animate-pulse shadow-sm relative overflow-hidden" style={{ width: '65%' }}>
            {/* Shimmer effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" style={{ animationDuration: '2s' }}></div>
          </div>
        </div>
        
        {/* Loading Steps */}
        <div className="space-y-2 text-sm text-slate-500">
          <div className="flex items-center justify-center space-x-2">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
            <span>Setting up your dashboard</span>
          </div>
          <div className="flex items-center justify-center space-x-2" style={{ animationDelay: '0.2s' }}>
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <span>Loading your data</span>
          </div>
          <div className="flex items-center justify-center space-x-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            <span>Almost ready...</span>
          </div>
        </div>
        
        {/* Floating Cards Animation */}
        <div className="absolute -top-10 -left-10 opacity-20">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-200 to-cyan-200 rounded-lg animate-float shadow-lg"></div>
        </div>
        <div className="absolute -top-5 -right-12 opacity-25">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-200 to-blue-200 rounded-lg animate-float shadow-lg" style={{ animationDelay: '1s' }}></div>
        </div>
        <div className="absolute -bottom-8 -left-8 opacity-20">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-200 to-emerald-200 rounded-lg animate-float shadow-lg" style={{ animationDelay: '2s' }}></div>
        </div>
      </div>

      {/* CSS for custom animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2s linear infinite;
        }
      `}</style>
    </div>
  );
};
export default LoadingScreen;