import React from 'react';
import { Link } from 'react-router-dom';    /* No full page refresh with Link unlike <a>*/

const Footer = () => {
  return (
    <footer className="bg-dark text-white py-5">
      <div className="container">
        <div className="row g-5 mb-5">
          {/* Company Info */}
          <div className="col-lg-3 col-md-6 mb-4 mb-lg-0">
            <h3 className="h5 mb-4 text-white">CompanionCare</h3>
            <p className="text-light small mb-3">
              Your trusted partner in pet adoption and care. We connect loving
              families with pets in need, providing support and resources for a
              lifetime of companionship.
            </p>
          </div>

          {/* Quick Links */}
          <div className="col-lg-3 col-md-6 mb-4 mb-lg-0">
            <h3 className="h6 mb-4 text-white">Quick Links</h3>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/" className="text-light text-decoration-none small">
                  Home
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/adopt" className="text-light text-decoration-none small">
                  Adopt
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/breed" className="text-light text-decoration-none small">
                  Breed
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/shop" className="text-light text-decoration-none small">
                  Shop
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/about" className="text-light text-decoration-none small">
                  About Us
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/cart" className="text-light text-decoration-none small">
                  Cart
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/profile" className="text-light text-decoration-none small">
                  Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="col-lg-3 col-md-6 mb-4 mb-lg-0">
            <h3 className="h6 mb-4 text-white">Contact Us</h3>
            <ul className="list-unstyled">
              <li className="mb-2">
                <i className="fas fa-map-marker-alt me-2 text-light"></i>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Downtown+Beirut+Lebanon"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-light text-decoration-none small"
                >
                  Downtown<br />Beirut, Lebanon
                </a>
              </li>
              <li className="mb-2">
                <i className="fas fa-phone me-2 text-light"></i>
                <a
                  href="tel:+96176550359"
                  className="text-light text-decoration-none small"
                >
                  +961 76 550 349
                </a>
              </li>
              <li className="mb-2">
                <i className="fas fa-envelope me-2 text-light"></i>
                <a
                  href="mailto:info@companioncare.com"
                  className="text-light text-decoration-none small"
                >
                  info@companioncare.com
                </a>
              </li>
              <li className="mb-2">
                <i className="fas fa-clock me-2 text-light"></i>
                <span className="small text-light">
                  Mon-Sat: 9:00 AM - 6:00 PM<br />Sunday: 10:00 AM - 4:00 PM
                </span>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div className="col-lg-3 col-md-6 mb-4 mb-lg-0">
            <h3 className="h6 mb-4 text-white">Follow Us</h3>
            <div className="social-links d-flex gap-3">
              <a
                href="https://www.instagram.com/companioncareteam/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit our Instagram page"
                className="text-white"
              >
                <i className="fab fa-instagram fa-lg"></i>
              </a>
              <a
                href="https://www.facebook.com/companioncareteam"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit our Facebook page"
                className="text-white"
              >
                <i className="fab fa-facebook fa-lg"></i>
              </a>
              <a
                href="https://x.com/CompanionC22371"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit our X page"
                className="text-white"
              >
                <i className="fab fa-x-twitter fa-lg"></i>
              </a>
              <a
                href="https://www.tiktok.com/@companioncareteam"
                target="_blank"    /*opens the link in a new tab*/
                rel="noopener noreferrer" /*prevents the page from being opened in a new tab*/
                aria-label="Visit our TikTok page"
                className="text-white"
              >
                <i className="fab fa-tiktok fa-lg"></i>
              </a>
            </div>
          </div>
        </div>
        <hr className="my-4 bg-secondary" />
        <div className="row">
          <div className="col-12 text-center">
            <p className="small text-light mb-0">
              © 2025 CompanionCare. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
















