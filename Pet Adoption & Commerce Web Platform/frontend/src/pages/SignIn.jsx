import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';
import Footer from '../components/Footer';
import { validateEmail, validatePassword } from '../utils/validation';

const SignIn = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'user'
  });
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEmailBlur = () => {
    if (formData.email) {
      const validation = validateEmail(formData.email);
      if (!validation.valid) {
        setEmailError(validation.message);
      } else {
        setEmailError('');
      }
    } else {
      setEmailError('');
    }
  };

  const handleEmailChange = (e) => {
    setFormData({ ...formData, email: e.target.value });
    setEmailError('');
  };

  const handlePasswordBlur = () => {
    if (formData.password) {
      const validation = validatePassword(formData.password);
      if (!validation.valid) {
        setPasswordError(validation.message);
      } else {
        setPasswordError('');
      }
    } else {
      setPasswordError('');
    }
  };

  const handlePasswordChange = (e) => {
    setFormData({ ...formData, password: e.target.value });
    setPasswordError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.valid) {
      setEmailError(emailValidation.message);
      return;
    }

    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.valid) {
      setPasswordError(passwordValidation.message);
      return;
    }

    setLoading(true);
    try {
      const roleValue = formData.role === "shopOwner" ? "shopOwner" 
        : formData.role === "shelter" ? "shelter" 
        : "customer";
      
      await authAPI.login(formData.email, formData.password, roleValue);
      alert("Welcome back! You've successfully signed in.");
      navigate('/profile');
    } catch (error) {
      alert(error.message || "Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <main>
        {/* Page Header */}
        <header className="page-header bg-primary text-white py-5" role="banner">
          <div className="container text-center">
            <h1 className="display-4 fw-bold mb-3">Sign In</h1>
            <p className="lead">Access your CompanionCare account</p>
          </div>
        </header>

        {/* Sign In Form */}
        <section className="container my-5 py-5">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="card shadow-sm">
              <div className="card-body p-5">
                <h2 id="signInHeading" className="h4 mb-4 text-center">Welcome Back</h2>

                <form onSubmit={handleSubmit} aria-labelledby="signInHeading">
                  {/* <fieldset className="mb-4 border-0 p-0">
                    <legend className="form-label fw-bold">I am a:</legend>
                    <div className="row g-3">
                      <div className="col-md-4">
                        <div
                          className={`form-check form-check-card p-3 border rounded ${
                            formData.role === 'user' ? 'border-primary bg-light' : ''
                          }`}
                        >
                          <input
                            className="form-check-input"
                            type="radio"
                            name="userRole"
                            id="roleUser"
                            value="user"
                            checked={formData.role === 'user'}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                          />
                          <label className="form-check-label w-100" htmlFor="roleUser">
                            <i className="fas fa-user fa-2x text-primary mb-2 d-block"></i>
                            <strong>Normal User</strong>
                            <p className="small text-muted mb-0 mt-1">
                              Want to adopt a pet or buy pet products
                            </p>
                          </label>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div
                          className={`form-check form-check-card p-3 border rounded ${
                            formData.role === 'shopOwner' ? 'border-primary bg-light' : ''
                          }`}
                        >
                          <input
                            className="form-check-input"
                            type="radio"
                            name="userRole"
                            id="roleShopOwner"
                            value="shopOwner"
                            checked={formData.role === 'shopOwner'}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                          />
                          <label className="form-check-label w-100" htmlFor="roleShopOwner">
                            <i className="fas fa-store fa-2x text-primary mb-2 d-block"></i>
                            <strong>Shop Owner</strong>
                            <p className="small text-muted mb-0 mt-1">
                              Manage your shop supplies
                            </p>
                          </label>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div
                          className={`form-check form-check-card p-3 border rounded ${
                            formData.role === 'shelter' ? 'border-primary bg-light' : ''
                          }`}
                        >
                          <input
                            className="form-check-input"
                            type="radio"
                            name="userRole"
                            id="roleShelter"
                            value="shelter"
                            checked={formData.role === 'shelter'}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                          />
                          <label className="form-check-label w-100" htmlFor="roleShelter">
                            <i className="fas fa-home fa-2x text-primary mb-2 d-block"></i>
                            <strong>Shelter</strong>
                            <p className="small text-muted mb-0 mt-1">
                              Manage pet adoptions
                            </p>
                          </label>
                        </div>
                      </div>
                    </div>
                  </fieldset> */}

                  {/* Email */}
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">Email Address</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="fas fa-envelope"></i>
                      </span>
                      <input
                        type="email"
                        className={`form-control ${emailError ? 'is-invalid' : formData.email && !emailError ? 'is-valid' : ''}`}
                        id="email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleEmailChange}
                        onBlur={handleEmailBlur}
                        required
                      />
                    </div>
                    {emailError && (
                      <div className="text-danger small mt-1">
                        <i className="fas fa-exclamation-circle me-1"></i>
                        {emailError}
                      </div>
                    )}
                  </div>

                  {/* Password */}
                  <div className="mb-4">
                    <label htmlFor="password" className="form-label">Password</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="fas fa-lock"></i>
                      </span>
                      <input
                        type={showPassword ? "text" : "password"}
                        className={`form-control ${passwordError ? 'is-invalid' : formData.password && !passwordError ? 'is-valid' : ''}`}
                        id="password"
                        name="password"
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handlePasswordChange}
                        onBlur={handlePasswordBlur}
                        required
                      />
                      <button
                        className="btn btn-outline-secondary"
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                    {passwordError && (
                      <div className="text-danger small mt-1">
                        <i className="fas fa-exclamation-circle me-1"></i>
                        {passwordError}
                      </div>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="btn btn-primary w-100 btn-lg mb-3"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-2"></i>Signing In...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-sign-in-alt me-2"></i>Sign In
                      </>
                    )}
                  </button>

                  {/* Sign Up Link */}
                  <div className="text-center">
                    <p className="mb-0">
                      Don't have an account?{' '}
                      <Link to="/signup" className="text-decoration-none">
                        Sign up here
                      </Link>
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
      </main>
      <Footer />
    </>
  );
};

export default SignIn;






