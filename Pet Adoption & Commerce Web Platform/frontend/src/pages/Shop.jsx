import React, { useState, useEffect } from 'react';
import { productsAPI, cartAPI, authAPI } from '../utils/api';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';

const Shop = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);       /*useState lets your component remember a value and update it when something changes.*/
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [isShopOwner, setIsShopOwner] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category: '',
    stock: ''
  });

  useEffect(() => {
    loadProducts();
    checkShopOwner();
  }, []);    /*Runs once when the component mounts.*/

  useEffect(() => {
    filterProducts();
  }, [searchTerm, products]);  /*Whenever these change re-run the filterProducts function.*/

  const checkShopOwner = () => {
    const user = authAPI.getCurrentUser();
    setIsShopOwner(user && user.role === 'shopOwner');
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productsAPI.getAll();     /*get all the products from the backend*/
      setProducts(data); /*set the products to the data*/
      setFilteredProducts(data); /*set the filtered products to the data*/
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];    /*copy of all products*/

    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase())     /*search for a specific product*/
      );
    }

    setFilteredProducts(filtered);    /*store all the filtered products*/
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await productsAPI.create({
        ...newProduct,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock) || 0
      });
      alert('Product added successfully!');
      setShowAddProductModal(false);
      setNewProduct({
        name: '',
        description: '',
        price: '',
        image: '',
        category: '',
        stock: ''
      });
      loadProducts();
    } catch (error) {
      alert(error.message || 'Error adding product');
    }
  };

  const handleAddToCart = async (product) => {
    if (!authAPI.isAuthenticated()) {
      if (confirm('You need to sign in to add items to cart. Would you like to sign in?')) {
        navigate('/signin');
      }
      return;
    }

    const cartItem = {
      productId: product._id,
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    };

    await cartAPI.addItem(cartItem);
    alert(`${product.name} added to cart!`);
  };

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

  return (
    <>
      <main>
        <header className="page-header bg-primary text-white py-5" role="banner">
          <div className="container text-center">
            <h1 className="display-4 fw-bold mb-3">Pet Supplies Shop</h1>
            <p className="lead">Quality products for your furry friends</p>
          </div>
        </header>

        <section className="container my-5" aria-live="polite">
        {isShopOwner && (
          <div className="mb-4 text-end">
            <button
              className="btn btn-success"
              onClick={() => setShowAddProductModal(true)}
            >
              <i className="fas fa-plus me-2"></i>Add Product
            </button>
          </div>
        )}

        <div className="row mb-4">
          <div className="col-12">
            <form className="input-group" role="search" aria-label="Search products">
              <span className="input-group-text">
                <i className="fas fa-search"></i>
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search products by name or description..."
                value={searchTerm}      //controlled by searchterm
                onChange={(e) => setSearchTerm(e.target.value)}    //changes on each input change
              />
              {searchTerm && (
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => setSearchTerm('')}
                >
                  <i className="fas fa-times"></i>
                </button>
              )}
            </form>
          </div>
        </div>

        {loading ? (     //if loading ==true
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading products...</span>
            </div>
            <p className="mt-3 text-muted">Loading products from database...</p>
          </div>
        ) : filteredProducts.length === 0 ? (    //if no products
          <div className="text-center py-5">
            <i className="fas fa-shopping-bag fa-3x text-muted mb-3"></i>
            <p className="text-muted">No products available at the moment.</p>
          </div>
        ) : (       // if there are products
          <section className="row g-4" role="list">
            {filteredProducts.map((product) => (
              <article key={product._id} className="col-md-6 col-lg-4" role="listitem">
                <div className="card h-100 shadow-sm">
                  {product.image && (
                    <img
                      src={getImageSrc(product.image)}
                      className="card-img-top"
                      alt={product.name}
                      style={{ height: '250px', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = '/CompanionCareLogoNoBg.png';
                      }}
                    />
                  )}
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{product.name}</h5>
                    <p className="card-text flex-grow-1">
                      {product.description || 'No description available.'}
                    </p>
                    <div className="d-flex justify-content-between align-items-center mt-auto">
                      <span className="h5 text-primary mb-0">${product.price}</span>
                      {!isShopOwner && (
                        <button
                          className="btn btn-primary"
                          onClick={() => handleAddToCart(product)}
                          disabled={!product.stock || product.stock === 0}
                        >
                          <i className="fas fa-cart-plus me-2"></i>
                          {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                      )}
                    </div>
                    {product.stock !== undefined && (
                      <small className="text-muted mt-2">
                        Stock: {product.stock}
                      </small>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </section>
      </main>

      {/* Add Product Modal */}
      {showAddProductModal && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          aria-labelledby="addProductModalTitle"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 id="addProductModalTitle" className="modal-title">Add Product</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddProductModal(false)}></button>
              </div>
              <form onSubmit={handleAddProduct}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Product Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}   /* On change when users writes in input box
                      e contains the info  
                      setNEWproduct updates the product variable
                      ...product copies the existing prody=uct and the second part handles only the specific field and adds the value written in the box*/
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description *</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                      required
                    ></textarea>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Price ($) *</label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control"
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                        min="0"
                        required
                        style={{
                          MozAppearance: 'textfield'
                        }}
                        onWheel={(e) => e.target.blur()}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Stock *</label>
                      <input
                        type="number"
                        className="form-control"
                        value={newProduct.stock}
                        onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Category *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                      placeholder="e.g., food, toys, accessories"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Image URL *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newProduct.image}
                      onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                      placeholder="e.g., https://example.com/image.jpg or Images/product.jpg"
                      required
                    />
                    {newProduct.image && (newProduct.image.startsWith('http://') || newProduct.image.startsWith('https://')) && (
                      <div className="mt-2">
                        <small className="text-muted d-block mb-2">Image Preview:</small>
                        <img
                          src={newProduct.image}
                          alt="Preview"
                          className="img-thumbnail"
                          style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'cover' }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/CompanionCareLogoNoBg.png';
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowAddProductModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Add Product</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default Shop;
