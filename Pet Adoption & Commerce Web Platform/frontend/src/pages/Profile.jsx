import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, usersAPI, ordersAPI, adoptionsAPI } from '../utils/api';
import Footer from '../components/Footer';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orders, setOrders] = useState([]);
  const [adoptions, setAdoptions] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      loadData();
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user, activeTab]);

  const checkAuth = () => {
    if (!authAPI.isAuthenticated()) {
      navigate('/signin');
      return;
    }
    const currentUser = authAPI.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  };

  const loadData = async () => {
    try {
      const userData = await usersAPI.getProfile();
      setUser(userData);

      if (activeTab === 'orders' || activeTab === 'dashboard') {
        try {
          const ordersData = await ordersAPI.getMyOrders();
          setOrders(ordersData);
        } catch (error) {
          console.error('Error loading orders:', error);
        }
      }

      if (activeTab === 'adoptions' || activeTab === 'dashboard') {
        try {
          if (user?.role === 'shelter') {
            const adoptionsData = await adoptionsAPI.getShelterAdoptions();
            setAdoptions(adoptionsData);
          } else {
            const adoptionsData = await adoptionsAPI.getMyApplications();
            setAdoptions(adoptionsData);
          }
        } catch (error) {
          console.error('Error loading adoptions:', error);
        }
      }

      if (user?.role === 'shopOwner') {
        try {
          const salesData = await ordersAPI.getMySales();
          setSales(salesData || []);
        } catch (error) {
          console.error('Error loading sales:', error);
          setSales([]);
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      await authAPI.logout();
      navigate('/');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await usersAPI.updateProfile(profileForm);
      alert('Profile updated successfully!');
      loadData();
    } catch (error) {
      alert(error.message || 'Error updating profile');
    }
  };

  const handleAdoptionStatus = async (adoptionId, status) => {
    try {
      await adoptionsAPI.updateStatus(adoptionId, status);
      alert(`Adoption ${status} successfully!`);
      loadData();
    } catch (error) {
      alert(error.message || 'Error updating adoption status');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const isShelter = user.role === 'shelter';
  const isShopOwner = user.role === 'shopOwner';
  const isCustomer = user.role === 'customer' || user.role === 'user';

  return (
    <>
      <main>
        <header className="page-header bg-primary text-white py-5" role="banner">
          <div className="container text-center">
            <h1 className="display-4 fw-bold mb-3">My Profile</h1>
            <p className="lead">Manage your account and view your activity</p>
          </div>
        </header>

        <section className="container my-5">
          <nav className="nav nav-tabs mb-4" role="tablist" aria-label="Profile sections">
            <button
              className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
              type="button"
              role="tab"
              aria-selected={activeTab === 'dashboard'}
              id="tab-dashboard"
              aria-controls="panel-dashboard"
              style={activeTab !== 'dashboard' ? { color: 'black' } : {}}
              onClick={() => setActiveTab('dashboard')}
            >
              <i className="fas fa-home me-2"></i>Dashboard
            </button>
            {isCustomer && (
              <button
                className={`nav-link ${activeTab === 'orders' ? 'active' : ''}`}
                type="button"
                role="tab"
                aria-selected={activeTab === 'orders'}
                id="tab-orders"
                aria-controls="panel-orders"
                style={activeTab !== 'orders' ? { color: 'black' } : {}}
                onClick={() => setActiveTab('orders')}
              >
                <i className="fas fa-shopping-bag me-2"></i>My Orders
              </button>
            )}
            {(isCustomer || isShelter) && (
              <button
                className={`nav-link ${activeTab === 'adoptions' ? 'active' : ''}`}
                type="button"
                role="tab"
                aria-selected={activeTab === 'adoptions'}
                id="tab-adoptions"
                aria-controls="panel-adoptions"
                style={activeTab !== 'adoptions' ? { color: 'black' } : {}}
                onClick={() => setActiveTab('adoptions')}
              >
                <i className={`fas ${isShelter ? 'fa-paw' : 'fa-heart'} me-2`}></i>
                {isShelter ? 'Adoption Requests' : 'My Adoptions'}
              </button>
            )}
            {isShopOwner && (
              <button
                className={`nav-link ${activeTab === 'sales' ? 'active' : ''}`}
                type="button"
                role="tab"
                aria-selected={activeTab === 'sales'}
                id="tab-sales"
                aria-controls="panel-sales"
                style={activeTab !== 'sales' ? { color: 'black' } : {}}
                onClick={() => setActiveTab('sales')}
              >
                <i className="fas fa-chart-line me-2"></i>Recent Sales
              </button>
            )}
            <button
              className={`nav-link ${activeTab === 'settings' ? 'active' : ''}`}
              type="button"
              role="tab"
              aria-selected={activeTab === 'settings'}
              id="tab-settings"
              aria-controls="panel-settings"
              style={activeTab !== 'settings' ? { color: 'black' } : {}}
              onClick={() => setActiveTab('settings')}
            >
              <i className="fas fa-cog me-2"></i>Settings
            </button>
          </nav>

          <div className="tab-content">
            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <section
                id="panel-dashboard"
                role="tabpanel"
                aria-labelledby="tab-dashboard"
              >
                {isShelter && (
                  <div className="row mb-4">
                    <div className="col-md-6 mb-3">
                      <div className="card text-white" style={{ backgroundColor: '#90EE90' }}>
                        <div className="card-body">
                          <h5 className="card-title small">Total Adoptions</h5>
                          <h3 className="mb-0">{adoptions.filter(a => a.status === 'approved' || a.status === 'completed').length}</h3>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <div className="card text-white" style={{ backgroundColor: '#28a745' }}>
                        <div className="card-body">
                          <h5 className="card-title small">Pending</h5>
                          <h3 className="mb-0">{adoptions.filter(a => a.status === 'pending').length}</h3>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {isShopOwner && (
                  <div className="row mb-4">
                    <div className="col-md-6 mb-3">
                      <div className="card text-white" style={{ backgroundColor: '#90EE90' }}>
                        <div className="card-body">
                          <h5 className="card-title small">Total Sales</h5>
                          <h3 className="mb-0">{sales.length}</h3>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <div className="card text-white" style={{ backgroundColor: '#28a745' }}>
                        <div className="card-body">
                          <h5 className="card-title small">Total Revenue</h5>
                          <h3 className="mb-0">
                            ${sales.reduce((sum, s) => sum + (s.revenue || 0), 0).toFixed(2)}
                          </h3>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {isCustomer && (
                  <div className="row mb-4">
                    <div className="col-md-6 mb-3">
                      <div className="card text-white" style={{ backgroundColor: '#90EE90' }}>
                        <div className="card-body">
                          <h5 className="card-title small">My Orders</h5>
                          <h3 className="mb-0">{orders.length}</h3>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <div className="card text-white" style={{ backgroundColor: '#28a745' }}>
                        <div className="card-body">
                          <h5 className="card-title small">Adoption Applications</h5>
                          <h3 className="mb-0">{adoptions.length}</h3>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">Welcome, {user.firstName}!</h5>
                    <p className="card-text">
                      Role: <span className="badge bg-primary">{user.role}</span>
                    </p>
                    <p className="card-text">Email: {user.email}</p>
                    {user.phone && <p className="card-text">Phone: {user.phone}</p>}
                    {user.address && <p className="card-text">Address: {user.address}</p>}
                  </div>
                </div>
              </section>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && isCustomer && (
              <section
                id="panel-orders"
                role="tabpanel"
                aria-labelledby="tab-orders"
              >
                <h4 className="mb-4">My Orders</h4>
                {orders.length === 0 ? (
                  <div className="text-center py-5">
                    <i className="fas fa-shopping-bag fa-3x text-muted mb-3"></i>
                    <p className="text-muted">You haven't placed any orders yet.</p>
                    <button className="btn btn-primary" onClick={() => navigate('/shop')}>
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  <div className="row">
                    {orders.map((order) => (
                      <div key={order._id} className="col-12 mb-3">
                        <div className="card">
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                              <div>
                                <h5 className="card-title">Order #{order._id.slice(-6)}</h5>
                                <p className="text-muted small mb-0">
                                  {new Date(order.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                              <div className="text-end">
                                <h5 className="text-primary">${order.total?.toFixed(2)}</h5>
                                {order.status && order.status !== 'pending' && (
                                  <small className="badge bg-secondary">{order.status}</small>
                                )}
                              </div>
                            </div>
                            <div className="row">
                              {order.items?.map((item, idx) => {
                                const itemPrice = item.price || item.product?.price || 0;
                                const itemQuantity = item.quantity || 1;
                                return (
                                  <div key={idx} className="col-md-6 mb-2">
                                    <small>
                                      {item.product?.name || item.productName} -
                                      ${(itemPrice * itemQuantity).toFixed(2)}
                                    </small>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Adoptions Tab */}
            {activeTab === 'adoptions' && (
              <section
                id="panel-adoptions"
                role="tabpanel"
                aria-labelledby="tab-adoptions"
              >
                <h4 className="mb-4">
                  {isShelter ? 'Adoption Requests' : 'My Adoption Applications'}
                </h4>
                {adoptions.length === 0 ? (
                  <div className="text-center py-5">
                    <i className="fas fa-heart fa-3x text-muted mb-3"></i>
                    <p className="text-muted">
                      {isShelter
                        ? 'No adoption requests yet.'
                        : "You haven't submitted any adoption applications yet."
                      }
                    </p>
                    {!isShelter && (
                      <button className="btn btn-primary" onClick={() => navigate('/adopt')}>
                        Browse Pets
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="row">
                    {adoptions.map((adoption) => (
                      <div key={adoption._id} className="col-12 mb-3">
                        <div className="card">
                          <div className="card-body">
                            <div className="row">
                              <div className="col-md-8">
                                <h5 className="card-title">
                                  {adoption.pet?.name || 'Pet'}
                                  {adoption.status && adoption.status !== 'pending' && (
                                    <small className="badge bg-secondary ms-2">{adoption.status}</small>
                                  )}
                                </h5>
                                <p className="text-muted small mb-2">
                                  {adoption.pet?.type} • {adoption.pet?.breed}
                                </p>
                                {isShelter ? (
                                  <div>
                                    <p><strong>Applicant:</strong> {adoption.applicant?.firstName} {adoption.applicant?.lastName}</p>
                                    <p><strong>Email:</strong> {adoption.applicant?.email}</p>
                                    <p><strong>Phone:</strong> {adoption.phone}</p>
                                    <p><strong>Address:</strong> {adoption.address}</p>
                                    <p><strong>Home Type:</strong> {adoption.homeType}</p>
                                    <p><strong>Has Other Pets:</strong> {adoption.hasPets}</p>
                                    <p><strong>Reason:</strong> {adoption.reason}</p>
                                  </div>
                                ) : (
                                  <p className="small">
                                    Applied on: {new Date(adoption.createdAt).toLocaleDateString()}
                                  </p>
                                )}
                              </div>
                              {isShelter && adoption.status === 'pending' && (
                                <div className="col-md-4 text-end">
                                  <button
                                    className="btn btn-success me-2"
                                    onClick={() => handleAdoptionStatus(adoption._id, 'approved')}
                                  >
                                    Approve
                                  </button>
                                  <button
                                    className="btn btn-danger"
                                    onClick={() => handleAdoptionStatus(adoption._id, 'rejected')}
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Sales Tab (Shop Owner) */}
            {activeTab === 'sales' && isShopOwner && (
              <section
                id="panel-sales"
                role="tabpanel"
                aria-labelledby="tab-sales"
              >
                <h4 className="mb-4">Recent Sales</h4>
                {sales.length === 0 ? (
                  <div className="text-center py-5">
                    <i className="fas fa-chart-line fa-3x text-muted mb-3"></i>
                    <p className="text-muted">No sales yet.</p>
                  </div>
                ) : (
                  <div className="row">
                    {sales.map((sale, index) => (
                      <div key={sale.orderId || sale._id || index} className="col-12 mb-3">
                        <div className="card">
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start">
                              <div>
                                <h5 className="card-title">
                                  Order #{(sale.orderId || sale._id || '').toString().slice(-6)}
                                </h5>
                                <p className="text-muted small mb-2">
                                  Customer: {sale.customer?.firstName || 'N/A'} {sale.customer?.lastName || ''}
                                </p>
                                <p className="text-muted small mb-2">
                                  {sale.createdAt ? new Date(sale.createdAt).toLocaleDateString() : 'N/A'}
                                </p>
                                <div className="mt-2">
                                  {sale.items?.map((item, idx) => (
                                    <small key={idx} className="d-block mb-1">
                                      {item.productName || item.product?.name || 'Product'} -
                                      ${((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                                    </small>
                                  ))}
                                </div>
                              </div>
                              <div className="text-end">
                                <h5 className="text-primary">
                                  ${(sale.revenue || 0).toFixed(2)}
                                </h5>
                                {sale.status && sale.status !== 'pending' && (
                                  <small className="badge bg-secondary">{sale.status}</small>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <section
                id="panel-settings"
                role="tabpanel"
                aria-labelledby="tab-settings"
              >
                <h4 className="mb-4">Settings</h4>
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title mb-4">Update Profile</h5>
                    <form onSubmit={handleUpdateProfile}>
                      <div className="row g-3 mb-3">
                        <div className="col-md-6">
                          <label className="form-label">First Name</label>
                          <input
                            type="text"
                            className="form-control"
                            value={profileForm.firstName}
                            onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Last Name</label>
                          <input
                            type="text"
                            className="form-control"
                            value={profileForm.lastName}
                            onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Email</label>
                        <input
                          type="email"
                          className="form-control"
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Phone</label>
                        <input
                          type="tel"
                          className="form-control"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        />
                      </div>
                      <div className="mb-4">
                        <label className="form-label">Address</label>
                        <input
                          type="text"
                          className="form-control"
                          value={profileForm.address}
                          onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                        />
                      </div>
                      <button type="submit" className="btn btn-primary">
                        <i className="fas fa-save me-2"></i>Update Profile
                      </button>
                    </form>
                  </div>
                </div>

                <div className="card mt-4">
                  <div className="card-body">
                    <h5 className="card-title mb-4">Account Actions</h5>
                    <button type="button" className="btn btn-danger" onClick={handleLogout}>
                      <i className="fas fa-sign-out-alt me-2"></i>Logout
                    </button>
                  </div>
                </div>
              </section>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default Profile;
