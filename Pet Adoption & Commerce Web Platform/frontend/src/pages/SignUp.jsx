import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';
import Footer from '../components/Footer';
import intlTelInput from 'intl-tel-input';
import 'intl-tel-input/build/css/intlTelInput.css';
import { validateEmail, validatePassword } from '../utils/validation';

const SignUp = () => {
  const navigate = useNavigate();
  const phoneInputRef = useRef(null);
  const itiRef = useRef(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
    role: 'user'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [phoneHint, setPhoneHint] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (phoneInputRef.current && typeof intlTelInput !== 'undefined') {
      itiRef.current = intlTelInput(phoneInputRef.current, {
        initialCountry: 'lb',
        preferredCountries: ['lb', 'us', 'gb', 'fr', 'ae', 'sa'],
        utilsScript: 'https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/19.2.16/js/utils.js',
        separateDialCode: true,
        nationalMode: false
      });

      const countryData = itiRef.current.getSelectedCountryData();
      setPhoneHint(`Format: ${countryData.dialCode} XX XXX XXX (8 digits)`);

      // Format phone number as XX XXX XXX and sync React state
      const handlePhoneInput = () => {
        if (phoneInputRef.current) {
          let inputValue = phoneInputRef.current.value;
          // Remove all non-digits
          const digitsOnly = inputValue.replace(/\D/g, '');

          // Format as XX XXX XXX if we have digits
          if (digitsOnly.length > 0) {
            let formatted = '';
            if (digitsOnly.length <= 2) {
              formatted = digitsOnly;
            } else if (digitsOnly.length <= 5) {
              formatted = `${digitsOnly.slice(0, 2)} ${digitsOnly.slice(2)}`;
            } else {
              formatted = `${digitsOnly.slice(0, 2)} ${digitsOnly.slice(2, 5)} ${digitsOnly.slice(5, 8)}`;
            }

            // Only update if the formatted value is different to avoid cursor jumping
            if (inputValue !== formatted) {
              phoneInputRef.current.value = formatted;
              inputValue = formatted;
            }
          }

          setFormData((prev) => ({ ...prev, phone: inputValue }));
          // Clear error when user types
          setErrors((prev) => ({ ...prev, phone: '' }));
        }
      };

      // Listen to input events to sync state
      phoneInputRef.current.addEventListener('input', handlePhoneInput);
      phoneInputRef.current.addEventListener('blur', handlePhoneInput);
      phoneInputRef.current.addEventListener('countrychange', () => {
        const countryData = itiRef.current.getSelectedCountryData();
        setPhoneHint(`Format: ${countryData.dialCode} XX XXX XXX (8 digits)`);
        handlePhoneInput(); // Sync state when country changes
      });
    }

    return () => {
      if (itiRef.current) {
        itiRef.current.destroy();
      }
    };
  }, []);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validateForm = () => {
    const validationErrors = {};

    const firstName = formData.firstName.trim();
    const lastName = formData.lastName.trim();
    const address = formData.address.trim();

    // Get phone number directly from input element or intlTelInput
    let phoneInput = '';
    if (phoneInputRef.current) {
      phoneInput = phoneInputRef.current.value.trim();
    } else {
      phoneInput = formData.phone.trim();
    }

    if (!firstName) {
      validationErrors.firstName = 'First name is required';
    } else if (firstName.length < 2) {
      validationErrors.firstName = 'First name must be at least 2 characters';
    }

    if (!lastName) {
      validationErrors.lastName = 'Last name is required';
    } else if (lastName.length < 2) {
      validationErrors.lastName = 'Last name must be at least 2 characters';
    }

    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.valid) {
      validationErrors.email = emailValidation.message;
    }

    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.valid) {
      validationErrors.password = passwordValidation.message;
    }

    if (!formData.confirmPassword) {
      validationErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      validationErrors.confirmPassword = 'Passwords do not match';
    }

    if (!address) {
      validationErrors.address = 'Address is required';
    }

    if (!phoneInput) {
      validationErrors.phone = 'Phone number is required';
    } else {
      // With separateDialCode: true, the input value should contain only the national number
      // Extract just the digits from the input
      const digitsOnly = phoneInput.replace(/\D/g, '');
      if (digitsOnly.length !== 8) {
        validationErrors.phone = 'Phone number must be exactly 8 digits';
      }
    }

    return validationErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Get phone number directly from input element
    let phoneInputValue = '';
    if (phoneInputRef.current) {
      phoneInputValue = phoneInputRef.current.value.trim();
      // Sync with state
      setFormData((prev) => ({ ...prev, phone: phoneInputValue }));
    } else {
      phoneInputValue = formData.phone.trim();
    }

    const validationErrors = validateForm();
    let phone = phoneInputValue;

    // Validate phone number - with separateDialCode: true, phoneInputValue should be national number only
    const phoneDigits = phoneInputValue.replace(/\D/g, '');
    if (!phoneDigits) {
      validationErrors.phone = 'Phone number is required';
    } else if (phoneDigits.length !== 8) {
      validationErrors.phone = 'Phone number must be exactly 8 digits (format: XX XXX XXX)';
    } else {
      // If we have 8 digits, accept it and try to get the formatted international number
      if (itiRef.current && typeof itiRef.current.getNumber === 'function') {
        try {
          // Try to get the full international number, but don't fail if it's not "valid" by intlTelInput standards
          // We accept any 8-digit number
          const fullNumber = itiRef.current.getNumber();
          if (fullNumber) {
            phone = fullNumber;
          } else {
            // Fallback: construct the number manually with country code
            const countryData = itiRef.current.getSelectedCountryData();
            if (countryData && countryData.dialCode) {
              phone = `+${countryData.dialCode.replace(/\D/g, '')}${phoneDigits}`;
            } else {
              phone = phoneInputValue;
            }
          }
        } catch (e) {
          // If getNumber fails, construct manually
          const countryData = itiRef.current.getSelectedCountryData();
          if (countryData && countryData.dialCode) {
            phone = `+${countryData.dialCode.replace(/\D/g, '')}${phoneDigits}`;
          } else {
            phone = phoneInputValue;
          }
        }
      } else {
        // If intlTelInput not available, use the input value
        phone = phoneInputValue;
      }
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const roleValue = formData.role === "shopOwner" ? "shopOwner"
        : formData.role === "shelter" ? "shelter"
          : "customer";

      const userData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: phone,
        address: formData.address,
        password: formData.password,
        role: roleValue
      };

      await authAPI.register(userData);
      alert("Account created successfully! Welcome to CompanionCare.");
      navigate('/signin');
    } catch (error) {
      alert(error.message || "Error creating account. Please try again.");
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
            <h1 className="display-4 fw-bold mb-3">Sign Up</h1>
            <p className="lead">Create your CompanionCare account</p>
          </div>
        </header>

        {/* Sign Up Form */}
        <section className="container my-5 py-5">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
              <div className="card shadow-sm">
                <div className="card-body p-5">
                  <h2 id="signUpHeading" className="h4 mb-4 text-center">Join CompanionCare</h2>

                  <form onSubmit={handleSubmit} aria-labelledby="signUpHeading">
                    <fieldset className="mb-4 border-0 p-0">
                      <legend className="form-label fw-bold">I am a:</legend>
                      <div className="row g-3">
                        <div className="col-md-4">
                          <div
                            className={`form-check form-check-card p-3 border rounded ${formData.role === 'user' ? 'border-primary bg-light' : ''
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
                            className={`form-check form-check-card p-3 border rounded ${formData.role === 'shopOwner' ? 'border-primary bg-light' : ''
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
                            className={`form-check form-check-card p-3 border rounded ${formData.role === 'shelter' ? 'border-primary bg-light' : ''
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
                              <strong>Shelter Owner</strong>
                              <p className="small text-muted mb-0 mt-1">
                                Manage pet adoptions
                              </p>
                            </label>
                          </div>
                        </div>
                      </div>
                    </fieldset>

                    {/* Personal Information */}
                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label htmlFor="firstName" className="form-label">First Name</label>
                        <input
                          type="text"
                          className={`form-control ${errors.firstName ? 'is-invalid' : formData.firstName && !errors.firstName ? 'is-valid' : ''}`}
                          id="firstName"
                          name="firstName"
                          placeholder="Enter your first name"
                          value={formData.firstName}
                          onChange={(e) => handleFieldChange('firstName', e.target.value)}
                          required
                        />
                        {errors.firstName && (
                          <div className="invalid-feedback d-block">
                            {errors.firstName}
                          </div>
                        )}
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="lastName" className="form-label">Last Name</label>
                        <input
                          type="text"
                          className={`form-control ${errors.lastName ? 'is-invalid' : formData.lastName && !errors.lastName ? 'is-valid' : ''}`}
                          id="lastName"
                          name="lastName"
                          placeholder="Enter your last name"
                          value={formData.lastName}
                          onChange={(e) => handleFieldChange('lastName', e.target.value)}
                          required
                        />
                        {errors.lastName && (
                          <div className="invalid-feedback d-block">
                            {errors.lastName}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Email */}
                    <div className="mb-3">
                      <label htmlFor="email" className="form-label">Email Address</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="fas fa-envelope"></i>
                        </span>
                        <input
                          type="email"
                          className={`form-control ${errors.email ? 'is-invalid' : formData.email && !errors.email ? 'is-valid' : ''}`}
                          id="email"
                          name="email"
                          placeholder="Enter your email"
                          value={formData.email}
                          onChange={(e) => handleFieldChange('email', e.target.value)}
                          required
                        />
                      </div>
                      {errors.email && (
                        <div className="text-danger small mt-1">
                          <i className="fas fa-exclamation-circle me-1"></i>
                          {errors.email}
                        </div>
                      )}
                    </div>

                    {/* Phone */}
                    <div className="mb-3">
                      <label htmlFor="phone" className="form-label">Phone Number</label>
                      <div className="d-flex align-items-center gap-2">
                        <input
                          ref={phoneInputRef}
                          type="tel"
                          className={`form-control ${errors.phone ? 'is-invalid' : formData.phone && !errors.phone ? 'is-valid' : ''}`}
                          id="phone"
                          name="phone"
                          placeholder="Enter your phone number"
                          required
                        />
                        <small className="text-muted">{phoneHint}</small>
                      </div>
                      {errors.phone && (
                        <div className="text-danger small mt-1">
                          <i className="fas fa-exclamation-circle me-1"></i>
                          {errors.phone}
                        </div>
                      )}
                    </div>

                    {/* Address */}
                    <div className="mb-3">
                      <label htmlFor="address" className="form-label">Address</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="fas fa-map-marker-alt"></i>
                        </span>
                        <input
                          type="text"
                          className={`form-control ${errors.address ? 'is-invalid' : formData.address && !errors.address ? 'is-valid' : ''}`}
                          id="address"
                          name="address"
                          placeholder="Enter your address"
                          value={formData.address}
                          onChange={(e) => handleFieldChange('address', e.target.value)}
                          required
                        />
                      </div>
                      {errors.address && (
                        <div className="text-danger small mt-1">
                          <i className="fas fa-exclamation-circle me-1"></i>
                          {errors.address}
                        </div>
                      )}
                    </div>

                    {/* Password */}
                    <div className="mb-3">
                      <label htmlFor="password" className="form-label">Password</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="fas fa-lock"></i>
                        </span>
                        <input
                          type={showPassword ? "text" : "password"}
                          className={`form-control ${errors.password ? 'is-invalid' : formData.password && !errors.password ? 'is-valid' : ''}`}
                          id="password"
                          name="password"
                          placeholder="Create a password"
                          value={formData.password}
                          onChange={(e) => handleFieldChange('password', e.target.value)}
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
                      {errors.password && (
                        <div className="text-danger small mt-1">
                          <i className="fas fa-exclamation-circle me-1"></i>
                          {errors.password}
                        </div>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div className="mb-4">
                      <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <i className="fas fa-lock"></i>
                        </span>
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          className={`form-control ${errors.confirmPassword ? 'is-invalid' : formData.confirmPassword && !errors.confirmPassword ? 'is-valid' : ''}`}
                          id="confirmPassword"
                          name="confirmPassword"
                          placeholder="Confirm your password"
                          value={formData.confirmPassword}
                          onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
                          required
                        />
                        <button
                          className="btn btn-outline-secondary"
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <div className="text-danger small mt-1">
                          <i className="fas fa-exclamation-circle me-1"></i>
                          {errors.confirmPassword}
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
                          <i className="fas fa-spinner fa-spin me-2"></i>Creating Account...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-user-plus me-2"></i>Create Account
                        </>
                      )}
                    </button>

                    {/* Sign In Link */}
                    <div className="text-center">
                      <p className="mb-0">
                        Already have an account?{' '}
                        <Link to="/signin" className="text-decoration-none">
                          Sign in here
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

export default SignUp;






