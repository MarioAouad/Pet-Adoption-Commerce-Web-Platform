import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { authAPI, cartAPI } from '../utils/api';

const Navbar = () => {
  const location = useLocation();  /*Reads the current URL.

  When the URL changes, location changes → this will re-run your useEffect.*/
  const [isAuthenticated, setIsAuthenticated] = useState(false);   /*Tracks if the user is authenticated.*/
  const [cartCount, setCartCount] = useState(0);   /*Tracks the number of items in the cart.*/

  useEffect(() => {
    setIsAuthenticated(authAPI.isAuthenticated());  /*Checks if the user is authenticated.*/
    const cart = cartAPI.getCart();  /*Gets the cart items from the API.*/
    setCartCount(cart.length);  /*Sets the cart count to the number of items in the cart.*/
    
    // Listen for storage changes to update cart count
    const handleStorageChange = () => { /*Listens for storage changes to update cart count.*/
      const cart = cartAPI.getCart();  /*Gets the cart items from the API.*/
      setCartCount(cart.length);  /*Sets the cart count to the number of items in the cart.*/
      setIsAuthenticated(authAPI.isAuthenticated());  /*Checks if the user is authenticated.*/
    };
    
    window.addEventListener('storage', handleStorageChange);  /*Listens for storage changes to update cart count.*/
    // Also check periodically for same-tab updates
    const interval = setInterval(() => { /*Checks if the user is authenticated.*/
      const cart = cartAPI.getCart();  /*Gets the cart items from the API.*/
      setCartCount(cart.length);  /*Sets the cart count to the number of items in the cart.*/
      setIsAuthenticated(authAPI.isAuthenticated());  /*Checks if the user is authenticated.*/
    }, 500);  /*Checks if the user is authenticated.*/
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);  /*Removes the listener for storage changes.*/
      clearInterval(interval);  /*Clears the interval.*/
    };
  }, [location]);  /*Runs the effect when the location changes.*/

  const isActive = (path) => {  /*Checks if the current path is the same as the path passed in.*/
    return location.pathname === path ? 'active' : '';  /*Returns 'active' if the current path is the same as the path passed in, otherwise returns an empty string.*/
  };
 /*Classes are used automaticlly when mentioned*/
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white sticky-top shadow-sm">   
    
      <div className="container-fluid px-4">
        <Link className="navbar-brand" to="/">
          <img
            src="/CompanionCareLogoNoBg.png"
            alt="CompanionCare logo"
            className="nav-logo"
            style={{ height: '50px' }}
          />
        </Link>
          
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav mx-auto">
            <li className="nav-item">    
              <Link
                className={`nav-link ${isActive('/')}`}
                aria-current={location.pathname === '/' ? 'page' : undefined}
                to="/"
              >
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/adopt')}`} to="/adopt">
                Adopt
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/breed')}`} to="/breed">
                Breed
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/shop')}`} to="/shop">
                Shop
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/about')}`} to="/about">
                About Us
              </Link>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-3">
            <Link
              to="/cart"
              className="nav-icon position-relative"
              aria-label="Shopping Cart"
            >
              <i className="fas fa-shopping-cart"></i>
              {cartCount > 0 && (
                <span className="badge bg-dark rounded-circle position-absolute">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link
              to="/profile"
              className="nav-icon"
              aria-label="User Profile"
            >
              <i className="fas fa-user"></i>
            </Link>
            {!isAuthenticated && (
              <Link to="/signin" className="btn btn-primary">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

