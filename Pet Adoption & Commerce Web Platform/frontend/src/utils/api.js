// CompanionCare API Utility for React
// Handles all communication between frontend and backend

const API_BASE_URL = '/api';

// Helper function to get auth token from localStorage
function getAuthToken() {
  const userData = localStorage.getItem('companioncare_user');
  if (userData) {
    const user = JSON.parse(userData);
    return user.token;
  }
  return null;
}

// Helper function to make API requests
async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }
  
  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };
  
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    let data;
    try {
      data = await response.json();
    } catch (e) {
      const text = await response.text();
      throw new Error(`Server error: ${response.status} ${response.statusText}`);
    }
    
    if (!response.ok) {
      throw new Error(data.message || `API request failed: ${response.status}`);
    }
    
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Auth API
export const authAPI = {
  register: async (userData) => {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    if (response.token && response.user) {
      localStorage.setItem('companioncare_user', JSON.stringify({
        ...response.user,
        token: response.token,
        signedIn: true,
      }));
      
      // Load user's cart from backend after registration
      try {
        const userCart = await apiRequest('/users/me/cart');
        if (userCart && userCart.length > 0) {
          cartAPI.saveCart(userCart);
        }
      } catch (error) {
        console.error('Error loading cart from backend:', error);
      }
    }
    
    return response;
  },
  
  login: async (email, password, role) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    });
    
    if (response.token && response.user) {
      localStorage.setItem('companioncare_user', JSON.stringify({
        ...response.user,
        token: response.token,
        signedIn: true,
      }));
      
      // Load user's cart from backend after login
      try {
        const userCart = await apiRequest('/users/me/cart');
        if (userCart && userCart.length > 0) {
          cartAPI.saveCart(userCart);
        }
      } catch (error) {
        console.error('Error loading cart from backend:', error);
      }
    }
    
    return response;
  },
  
  getCurrentUser: () => {
    const userData = localStorage.getItem('companioncare_user');
    return userData ? JSON.parse(userData) : null;
  },
  
  logout: async () => {
    // Save cart to backend before logging out
    const user = authAPI.getCurrentUser();
    if (user && user.token) {
      try {
        const cart = cartAPI.getCart();
        await apiRequest('/users/me/cart', {
          method: 'PUT',
          body: JSON.stringify({ cart }),
        });
      } catch (error) {
        console.error('Error saving cart on logout:', error);
      }
    }
    localStorage.removeItem('companioncare_user');
    localStorage.removeItem('companioncare_cart');
  },
  
  isAuthenticated: () => {
    const user = authAPI.getCurrentUser();
    return user && user.token && user.signedIn;
  },
};

// Products API
export const productsAPI = {
  getAll: async () => {
    return await apiRequest('/products');
  },
  
  getById: async (id) => {
    return await apiRequest(`/products/${id}`);
  },
  
  create: async (productData) => {
    return await apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },
};

// Orders API
export const ordersAPI = {
  create: async (orderData) => {
    return await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  },
  
  getMyOrders: async () => {
    return await apiRequest('/orders/my-orders');
  },
  
  getMySales: async () => {
    return await apiRequest('/orders/my-sales');
  },
};

// Users API
export const usersAPI = {
  getProfile: async () => {
    return await apiRequest('/users/me');
  },
  
  updateProfile: async (userData) => {
    return await apiRequest('/users/me', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },
};

// Pets API
export const petsAPI = {
  getAll: async (filters = {}) => {
    const queryString = new URLSearchParams(filters).toString();
    const endpoint = queryString ? `/pets?${queryString}` : '/pets';
    return await apiRequest(endpoint);
  },
  
  getById: async (id) => {
    return await apiRequest(`/pets/${id}`);
  },
  
  create: async (petData) => {
    return await apiRequest('/pets', {
      method: 'POST',
      body: JSON.stringify(petData),
    });
  },
};

// Breeds API
export const breedsAPI = {
  getAll: async () => {
    return await apiRequest('/breeds');
  },
  
  getByType: async (type) => {
    return await apiRequest(`/breeds/${type}`);
  },
};

// Adoptions API
export const adoptionsAPI = {
  create: async (adoptionData) => {
    return await apiRequest('/adoptions', {
      method: 'POST',
      body: JSON.stringify(adoptionData),
    });
  },
  
  getMyApplications: async () => {
    return await apiRequest('/adoptions/my-applications');
  },
  
  getAll: async () => {
    return await apiRequest('/adoptions');
  },
  
  getShelterAdoptions: async () => {
    return await apiRequest('/adoptions/shelter/my-adoptions');
  },

  updateStatus: async (adoptionId, status) => {
    return await apiRequest(`/adoptions/${adoptionId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },
};

// Cart Management
export const cartAPI = {
  getCart: () => {
    const cart = localStorage.getItem('companioncare_cart');
    return cart ? JSON.parse(cart) : [];
  },
  
  saveCart: async (cart) => {
    localStorage.setItem('companioncare_cart', JSON.stringify(cart));
    
    // Sync with backend if user is authenticated
    const user = authAPI.getCurrentUser();
    if (user && user.token) {
      try {
        await apiRequest('/users/me/cart', {
          method: 'PUT',
          body: JSON.stringify({ cart }),
        });
      } catch (error) {
        console.error('Error syncing cart to backend:', error);
      }
    }
  },
  
  addItem: async (item) => {
    const cart = cartAPI.getCart();
    cart.push(item);
    await cartAPI.saveCart(cart);
  },
  
  removeItem: async (index) => {
    const cart = cartAPI.getCart();
    cart.splice(index, 1);
    await cartAPI.saveCart(cart);
  },
  
  clearCart: async () => {
    localStorage.removeItem('companioncare_cart');
    
    // Clear cart in backend if user is authenticated
    const user = authAPI.getCurrentUser();
    if (user && user.token) {
      try {
        await apiRequest('/users/me/cart', {
          method: 'PUT',
          body: JSON.stringify({ cart: [] }),
        });
      } catch (error) {
        console.error('Error clearing cart in backend:', error);
      }
    }
  },
  
  convertCartToOrder: async (cartItems) => {
    const productIds = cartItems.map(item => item.productId || item.id);
    const products = await Promise.all(
      productIds.map(id => productsAPI.getById(id).catch(() => null))
    );
    
    const items = cartItems.map((cartItem, index) => {
      const product = products.find(p => p && (p._id === cartItem.productId || p._id === cartItem.id));
      return {
        product: product ? product._id : null,
        quantity: cartItem.quantity || 1,
        price: cartItem.price,
      };
    }).filter(item => item.product !== null);
    
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    return {
      items,
      subtotal,
      tax,
      total,
    };
  },
};

