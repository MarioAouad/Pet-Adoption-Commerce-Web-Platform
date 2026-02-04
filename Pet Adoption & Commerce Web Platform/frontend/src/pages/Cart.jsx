import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cartAPI, ordersAPI, authAPI } from '../utils/api';
import Footer from '../components/Footer';

const getImageSrc = (imagePath) => {
    if (!imagePath) return '';
    // If it's a full URL, use it as-is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // Normalize path separators (handle both Windows \ and Unix /)
    let path = imagePath.replace(/\\/g, '/');
    
    // Extract just the filename from any path format
    // Handles: "Web_lastVersion/Images/product.jpg" -> "product.jpg"
    // Handles: "Images/product.jpg" -> "product.jpg"
    // Handles: "product.jpg" -> "product.jpg"
    const filename = path.split('/').pop();
    
    // Since Images is the public directory, serve from root
    return `/${filename}`;
};

const Cart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const cartItems = cartAPI.getCart();
    setCart(cartItems);
  };

  const removeItem = async (index) => {
    await cartAPI.removeItem(index);
    loadCart();
  };


  const calculateTotals = () => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  const handleCheckout = async () => {
    if (!authAPI.isAuthenticated()) {
      if (confirm('You need to sign in to checkout. Would you like to sign in?')) {
        navigate('/signin');
      }
      return;
    }

    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    setLoading(true);
    try {
      const orderData = await cartAPI.convertCartToOrder(cart);
      
      if (orderData.items.length === 0) {
        alert('Some items in your cart are no longer available.');
        loadCart();
        setLoading(false);
        return;
      }

      await ordersAPI.create(orderData);
      await cartAPI.clearCart();
      alert('Order placed successfully!');
      navigate('/profile');
    } catch (error) {
      alert(error.message || 'Error placing order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const { subtotal, tax, total } = calculateTotals();

  return (
    <>
      <main>
        <header className="page-header bg-primary text-white py-5" role="banner">
          <div className="container text-center">
            <h1 className="display-4 fw-bold mb-3">Shopping Cart</h1>
            <p className="lead">Review your items before checkout</p>
          </div>
        </header>

        <section className="container my-5" aria-live="polite">
        {cart.length === 0 ? (
          <div className="text-center py-5">
            <i className="fas fa-shopping-cart fa-3x text-muted mb-3"></i>
            <h3 className="mb-3">Your cart is empty</h3>
            <p className="text-muted mb-4">Start shopping to add items to your cart!</p>
            <button className="btn btn-primary" onClick={() => navigate('/shop')}>
              <i className="fas fa-shopping-bag me-2"></i>Go Shopping
            </button>
          </div>
        ) : (
          <div className="row">
            <section className="col-lg-8" aria-label="Cart items">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h2 className="card-title mb-4 h5">Cart Items ({cart.length})</h2>
                  <div role="list">
                    
                  {cart.map((item, index) => (     //list all items
                    //each item is stored in a list
                    <article key={index} role="listitem" className="border-bottom pb-3 mb-3">   
                      <div className="row align-items-center">
                        <div className="col-md-2">
                          {item.image && (
                            <img
                              src={getImageSrc(item.image)}
                              alt={item.name}
                              className="img-fluid rounded"
                              style={{ maxHeight: '100px', objectFit: 'cover' }}
                              onError={(e) => {
                                e.target.src = '/CompanionCareLogoNoBg.png';
                              }}
                            />
                          )}
                        </div>
                        <div className="col-md-4">
                          <h6 className="mb-1">{item.name}</h6>
                          <p className="text-muted small mb-0">${item.price.toFixed(2)} each</p>
                        </div>
                        <div className="col-md-3">
                          <p className="mb-0">
                            <strong>Quantity:</strong> {item.quantity || 1}
                          </p>
                        </div>
                        <div className="col-md-2 text-end">
                          <h6 className="mb-1">${((item.price * (item.quantity || 1)).toFixed(2))}</h6>
                        </div>
                        <div className="col-md-1 text-end">
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removeItem(index)}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                  </div>
                </div>
              </div>
            </section>

            <aside className="col-lg-4" aria-label="Order summary">
              <div className="card shadow-sm sticky-top" style={{ top: '100px', zIndex: 1010 }}>
                <div className="card-body">
                  <h2 className="card-title mb-4 h5">Order Summary</h2>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Tax (10%):</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between mb-4">
                    <strong>Total:</strong>
                    <strong className="text-primary">${total.toFixed(2)}</strong>
                  </div>
                  <button
                    className="btn btn-primary w-100 btn-lg"
                    onClick={handleCheckout}
                    disabled={loading || cart.length === 0}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-2"></i>Processing...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-check me-2"></i>Proceed to Checkout
                      </>
                    )}
                  </button>
                  <button
                    className="btn btn-outline-secondary w-100 mt-2"
                    onClick={() => navigate('/shop')}
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}
        </section>
      </main>
      <Footer />
    </>
  );
};

export default Cart;
