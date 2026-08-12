import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleHistoryClick = (e) => {
    if (!user) {
      e.preventDefault();
      toast.error('To save history, first login.');
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-8 h-20 bg-bg border-b border-white/5 backdrop-blur-md">
      <Link to="/" className="flex items-center gap-2 text-xl tracking-tight" id="nav-logo">
        <span className="text-text-2 font-normal">analytics</span>
        <span className="text-text-1 font-bold">RepoLens</span>
      </Link>

      <div className="hidden md:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
        <a href="#" className="text-[15px] font-medium text-text-2 hover:text-text-1 transition-colors">Product</a>
        <a href="#" className="text-[15px] font-medium text-text-2 hover:text-text-1 transition-colors">Solutions</a>
        <a href="#" className="text-[15px] font-medium text-text-2 hover:text-text-1 transition-colors">Pricing</a>
        <a href="#" className="text-[15px] font-medium text-text-2 hover:text-text-1 transition-colors">Docs</a>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <Link to="/history" onClick={handleHistoryClick} className="text-[15px] font-medium text-text-2 hover:text-text-1 transition-colors" id="nav-history">History</Link>
        {user ? (
          <>
            <span className="hidden sm:block text-sm text-text-3 max-w-[180px] truncate">{user.email}</span>
            <button onClick={handleLogout} className="px-4 py-2 rounded-lg border border-white/10 bg-transparent text-text-2 text-[15px] font-medium hover:border-primary/50 hover:text-primary hover:bg-primary-dim transition-all" id="nav-logout">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-[15px] font-medium text-text-2 hover:text-text-1 transition-colors" id="nav-login">Sign In</Link>
            <Link to="/register" className="px-6 py-2.5 rounded-lg bg-[#509dfc] text-black text-[15px] font-bold hover:bg-blue-400 hover:-translate-y-0.5 transition-all shadow-lg shadow-blue-500/20" id="nav-register">Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}
