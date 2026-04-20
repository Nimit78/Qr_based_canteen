import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import {
  Menu,
  X,
  ShoppingCart,
  User,
  LogOut,
  Package,
  History,
  Home,
  BarChart3,
  PieChart,
} from "lucide-react";
import logo from "../../assets/Logo.png";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const { getCartItemsCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isAdminRoute = location.pathname.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/admin" className="text-xl font-bold text-green-600">
              Campus Cravings Admin
            </Link>

            {/* Desktop Navigation - Hidden on mobile */}
            {isAuthenticated && isAdmin && (
              <>
                <nav className="hidden md:flex space-x-6">
                  <Link
                    to="/admin"
                    className={`${
                      location.pathname === "/admin"
                        ? "text-green-600"
                        : "text-gray-700"
                    } hover:text-green-600 flex items-center space-x-1`}
                  >
                    <Home size={16} />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    to="/admin/menu"
                    className={`${
                      location.pathname === "/admin/menu"
                        ? "text-green-600"
                        : "text-gray-700"
                    } hover:text-green-600 flex items-center space-x-1`}
                  >
                    <Package size={16} />
                    <span>Menu</span>
                  </Link>
                  <Link
                    to="/admin/stock"
                    className={`${
                      location.pathname === "/admin/stock"
                        ? "text-green-600"
                        : "text-gray-700"
                    } hover:text-green-600 flex items-center space-x-1`}
                  >
                    <PieChart size={16} />
                    <span>Stock</span>
                  </Link>
                  <Link
                    to="/admin/orders"
                    className={`${
                      location.pathname === "/admin/orders"
                        ? "text-green-600"
                        : "text-gray-700"
                    } hover:text-green-600 flex items-center space-x-1`}
                  >
                    <History size={16} />
                    <span>Orders</span>
                  </Link>
                  <Link
                    to="/admin/reports"
                    className={`${
                      location.pathname === "/admin/reports"
                        ? "text-green-600"
                        : "text-gray-700"
                    } hover:text-green-600 flex items-center space-x-1`}
                  >
                    <BarChart3 size={16} />
                    <span>Reports</span>
                  </Link>
                </nav>

                <div className="hidden md:flex items-center space-x-3">
                  <span className="text-sm text-gray-700">
                    Welcome, {user?.name}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 text-gray-700 hover:text-red-600"
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            )}

            {/* Mobile menu button for Admin */}
            <div className="md:hidden flex items-center space-x-2">
              {isAuthenticated && isAdmin && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-700">
                    Hi, {user?.name}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="text-gray-700 hover:text-red-600"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              )}

              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 text-gray-700 hover:text-green-600"
              >
                {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation Menu for Admin */}
          {isMenuOpen && isAdminRoute && (
            <div className="md:hidden py-4 border-t">
              <div className="flex flex-col space-y-4">
                <Link
                  to="/admin"
                  className="flex items-center space-x-2 text-gray-700 hover:text-green-600 p-2 rounded-lg hover:bg-gray-50"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Home size={18} />
                  <span>Dashboard</span>
                </Link>

                <Link
                  to="/admin/menu"
                  className="flex items-center space-x-2 text-gray-700 hover:text-green-600 p-2 rounded-lg hover:bg-gray-50"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Package size={18} />
                  <span>Menu Management</span>
                </Link>

                <Link
                  to="/admin/stock"
                  className="flex items-center space-x-2 text-gray-700 hover:text-green-600 p-2 rounded-lg hover:bg-gray-50"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <PieChart size={18} />
                  <span>Stock Management</span>
                </Link>

                <Link
                  to="/admin/orders"
                  className="flex items-center space-x-2 text-gray-700 hover:text-green-600 p-2 rounded-lg hover:bg-gray-50"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <History size={18} />
                  <span>Order Management</span>
                </Link>

                <Link
                  to="/admin/reports"
                  className="flex items-center space-x-2 text-gray-700 hover:text-green-600 p-2 rounded-lg hover:bg-gray-50"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <BarChart3 size={18} />
                  <span>Reports & Analytics</span>
                </Link>

                <div className="border-t pt-4 mt-2">
                  <div className="flex items-center space-x-2 text-sm text-gray-600 p-2">
                    <User size={16} />
                    <span>Signed in as: {user?.name}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600 p-2">
                    <span>Role: Administrator</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>
    );
  }

  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-xl font-bold text-green-600">
            <img src={logo} alt="Logo" className="h-20 w-30" />
          </Link>

          <nav className="hidden md:flex space-x-8">
            <Link
              to="/"
              className="text-gray-700 hover:text-green-600 transition-colors"
            >
              Home
            </Link>
            <Link
              to="/menu"
              className="text-gray-700 hover:text-green-600 transition-colors"
            >
              Menu
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  to="/my-orders"
                  className="text-gray-700 hover:text-green-600 transition-colors"
                >
                  My Orders
                </Link>
              </>
            )}
            <Link
              to="/contact"
              className="text-gray-700 hover:text-green-600 transition-colors"
            >
              Contact Us
            </Link>
          </nav>

          <div className="flex items-center space-x-4">
            {localStorage.getItem("token") ? (
              <Link
                to="/cart"
                className="relative p-2 text-gray-700 hover:text-green-600 transition-colors"
              >
                <ShoppingCart size={20} />
                {getCartItemsCount() > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {getCartItemsCount()}
                  </span>
                )}
              </Link>
            ) : (
              ""
            )}

            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-700 hidden md:block">
                  Hi, {user?.name}!
                </span>
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-red-600 transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-green-600 transition-colors"
                >
                  Login
                </Link>
                <span className="text-gray-400">|</span>
                <Link
                  to="/register"
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {isMenuOpen && !isAdminRoute && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col space-y-4">
              <Link
                to="/"
                className="text-gray-700 hover:text-green-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/menu"
                className="text-gray-700 hover:text-green-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Menu
              </Link>

              {isAuthenticated && (
                <>
                  <Link
                    to="/my-orders"
                    className="text-gray-700 hover:text-green-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    My Orders
                  </Link>
                </>
              )}

              <Link
                to="/contact"
                className="text-gray-700 hover:text-green-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact Us
              </Link>

              {!isAuthenticated && (
                <div className="flex flex-col space-y-2 pt-4 border-t">
                  <Link
                    to="/login"
                    className="text-gray-700 hover:text-green-600 text-center py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
