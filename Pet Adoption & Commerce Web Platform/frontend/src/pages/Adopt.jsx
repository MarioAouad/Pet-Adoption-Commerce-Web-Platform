import React, { useState, useEffect } from 'react';
import { petsAPI, adoptionsAPI, authAPI } from '../utils/api';
import Footer from '../components/Footer';
 /*All the variables needed*/
const Adopt = () => {
  const [pets, setPets] = useState([]);
  const [filteredPets, setFilteredPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: 'all',
    age: 'all',
    size: 'all',
    gender: 'all'
  });
  const [showAddPetModal, setShowAddPetModal] = useState(false);
  const [showAdoptModal, setShowAdoptModal] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);
  const [isShelterOwner, setIsShelterOwner] = useState(false);
  const [newPet, setNewPet] = useState({
    name: '',
    type: '',
    breed: '',
    age: '',
    gender: 'male',
    size: 'medium',
    description: '',
    images: ''
  });
  const [adoptionForm, setAdoptionForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    homeType: '',
    hasPets: '',
    reason: ''
  });

  useEffect(() => {
    loadPets();   /*load pets from backend*/
    checkShelterOwner();
    const user = authAPI.getCurrentUser();
    if (user) {     /*Fill the adoption form with the user's information , only once because of []*/
      setAdoptionForm(prev => ({
        ...prev,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || ''
      }));
    }
  }, []);

  useEffect(() => {
    filterPets();       /*This runs every time:

    filters change OR
    
    pets list changes
    
    So the filtered list always stays updated.*/
  }, [filters, pets]);

  const checkShelterOwner = () => {
    const user = authAPI.getCurrentUser();
    setIsShelterOwner(user && user.role === 'shelter');
  };

  const loadPets = async () => {
    try {
      setLoading(true);
      const data = await petsAPI.getAll();
      setPets(data);
      setFilteredPets(data);
    } catch (error) {
      console.error('Error loading pets:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterPets = () => {
    let filtered = [...pets];

    if (filters.type !== 'all') {
      filtered = filtered.filter(pet => pet.type === filters.type);
    }

    if (filters.age !== 'all') {
      filtered = filtered.filter(pet => {
        const age = pet.age || 0;
        if (filters.age === 'puppy') return age <= 1;
        if (filters.age === 'young') return age > 1 && age <= 3;
        if (filters.age === 'adult') return age > 3 && age <= 7;
        if (filters.age === 'senior') return age > 7;
        return true;
      });
    }

    if (filters.size !== 'all') {
      filtered = filtered.filter(pet => pet.size === filters.size);
    }

    if (filters.gender !== 'all') {
      filtered = filtered.filter(pet => pet.gender === filters.gender);
    }

    setFilteredPets(filtered);
  };

  const handleAddPet = async (e) => {
    e.preventDefault();  /*Prevent page refresh*/
    try {
      await petsAPI.create({
        ...newPet,
        age: newPet.age ? parseInt(newPet.age) : null,
        images: newPet.images ? [newPet.images] : []
      });
      alert('Pet added successfully!');
      setShowAddPetModal(false);
      setNewPet({
        name: '',
        type: '',
        breed: '',
        age: '',
        gender: 'male',
        size: 'medium',
        description: '',
        images: ''
      });
      loadPets();
    } catch (error) {
      alert(error.message || 'Error adding pet');
    }
  };

  const handleAdopt = (pet) => {
    setSelectedPet(pet);
    setShowAdoptModal(true);
  };

  const handleSubmitAdoption = async (e) => {
    e.preventDefault();
    try {
      const shelterOwnerId = selectedPet.shelterOwner?._id || selectedPet.shelterOwner;
      await adoptionsAPI.create({
        petId: selectedPet._id,
        petName: selectedPet.name,
        petType: selectedPet.type,
        petBreed: selectedPet.breed,
        petAge: selectedPet.age,
        petSize: selectedPet.size,
        petGender: selectedPet.gender,
        petDescription: selectedPet.description,
        petImage: selectedPet.images?.[0] || '',
        petShelter: selectedPet.shelter,
        shelterOwnerId: shelterOwnerId,
        ...adoptionForm
      });
      alert('Adoption application submitted successfully!');
      setShowAdoptModal(false);
      setSelectedPet(null);
    } catch (error) {
      alert(error.message || 'Error submitting adoption application');
    }
  };

  const getAgeCategory = (age) => {
    if (!age) return 'Unknown';
    if (age <= 1) return 'Puppy/Kitten';
    if (age <= 3) return 'Young';
    if (age <= 7) return 'Adult';
    return 'Senior';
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
    // Handles: "Web_lastVersion/Images/DidYouKnow1.jpg" -> "DidYouKnow1.jpg"
    // Handles: "Images/DidYouKnow1.jpg" -> "DidYouKnow1.jpg"
    // Handles: "DidYouKnow1.jpg" -> "DidYouKnow1.jpg"
    const filename = path.split('/').pop();
    
    // Since Images is the public directory, serve from root
    return `/${filename}`;
  };
/*<> to not put div*/
  return (
    <>
      <main>
        <header className="page-header bg-primary text-white py-5" role="banner">
          <div className="container text-center">
            <h1 className="display-4 fw-bold mb-3">Find Your Perfect Companion</h1>
            <p className="lead">
              Every adoption saves a life. Browse our available pets and give them
              a loving home.
            </p>
          </div>
        </header>

        <section className="container my-5" aria-live="polite" aria-busy={loading}>
        {isShelterOwner && (
          <div className="mb-4 text-end">
            <button
              className="btn btn-success"
              onClick={() => setShowAddPetModal(true)}
            >
              <i className="fas fa-plus me-2"></i>Add Pet for Adoption
            </button>
          </div>
        )}

        <section className="filter-section mb-4" aria-labelledby="petFiltersHeading">
          <h2 id="petFiltersHeading" className="visually-hidden">Filter pets</h2>
          <form className="row g-3" aria-describedby="petFiltersHeading">
            <div className="col-md-3">
              <label htmlFor="petType" className="form-label">Pet Type</label>
              <select
                className="form-select"
                id="petType"
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              >
                <option value="all">All Types</option>
                <option value="dog">Dogs</option>
                <option value="cat">Cats</option>
                <option value="rabbit">Rabbits</option>
                <option value="bird">Birds</option>
              </select>
            </div>
            <div className="col-md-3">
              <label htmlFor="petAge" className="form-label">Age</label>
              <select
                className="form-select"
                id="petAge"
                value={filters.age}
                onChange={(e) => setFilters({ ...filters, age: e.target.value })}
              >
                <option value="all">All Ages</option>
                <option value="puppy">Puppy/Kitten (0-1 year)</option>
                <option value="young">Young (1-3 years)</option>
                <option value="adult">Adult (3-7 years)</option>
                <option value="senior">Senior (7+ years)</option>
              </select>
            </div>
            <div className="col-md-3">
              <label htmlFor="petSize" className="form-label">Size</label>
              <select
                className="form-select"
                id="petSize"
                value={filters.size}
                onChange={(e) => setFilters({ ...filters, size: e.target.value })}
              >
                <option value="all">All Sizes</option>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
            <div className="col-md-3">
              <label htmlFor="petGender" className="form-label">Gender</label>
              <select
                className="form-select"
                id="petGender"
                value={filters.gender}
                onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
              >
                <option value="all">All</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </form>
        </section>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading pets...</span>
            </div>
            <p className="mt-3 text-muted">Loading pets from database...</p>
          </div>
        ) : filteredPets.length === 0 ? (
          <div className="text-center py-5">
            <i className="fas fa-paw fa-3x text-muted mb-3"></i>
            <p className="text-muted">No pets available for adoption at the moment.</p>
          </div>
        ) : (
          <section className="row g-4 list-unstyled" role="list">
            {filteredPets.map((pet) => (
              <article key={pet._id} className="col-md-6 col-lg-4" role="listitem">
                <div className="card h-100 shadow-sm">
                  {pet.images && pet.images[0] && (
                    <figure className="m-0">
                      <img
                        src={getImageSrc(pet.images[0])}
                        className="card-img-top"
                        alt={pet.name}
                        style={{ height: '250px', objectFit: 'cover' }}
                      />
                      <figcaption className="visually-hidden">{pet.name}</figcaption>
                    </figure>
                  )}
                  <div className="card-body">
                    <h5 className="card-title">{pet.name}</h5>
                    <p className="card-text">
                      <small className="text-muted">
                        {pet.type} • {pet.breed || 'Mixed'} • {getAgeCategory(pet.age)}
                      </small>
                    </p>
                    <p className="card-text">{pet.description || 'No description available.'}</p>
                    {!isShelterOwner && (
                      <button
                        type="button"
                        className="btn btn-primary w-100"
                        onClick={() => handleAdopt(pet)}
                      >
                        Adopt Me
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
        </section>
      </main>

      {/* Add Pet Modal */}
      {showAddPetModal && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          aria-labelledby="addPetModalTitle"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 id="addPetModalTitle" className="modal-title">Add Pet for Adoption</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowAddPetModal(false)}></button>
              </div>
              <form onSubmit={handleAddPet}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newPet.name}
                      onChange={(e) => setNewPet({ ...newPet, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Type *</label>
                    <select
                      className="form-select"
                      value={newPet.type}
                      onChange={(e) => setNewPet({ ...newPet, type: e.target.value })}
                      required
                    >
                      <option value="">Select type</option>
                      <option value="dog">Dog</option>
                      <option value="cat">Cat</option>
                      <option value="rabbit">Rabbit</option>
                      <option value="bird">Bird</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Breed *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newPet.breed}
                      onChange={(e) => setNewPet({ ...newPet, breed: e.target.value })}
                      required
                    />
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Age (years) *</label>
                      <input
                        type="number"
                        className="form-control"
                        value={newPet.age}
                        onChange={(e) => setNewPet({ ...newPet, age: e.target.value })}
                        min="0"
                        style={{
                          MozAppearance: 'textfield'
                        }}
                        onWheel={(e) => e.target.blur()}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Gender *</label>
                      <select
                        className="form-select"
                        value={newPet.gender}
                        onChange={(e) => setNewPet({ ...newPet, gender: e.target.value })}
                        required
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Size *</label>
                    <select
                      className="form-select"
                      value={newPet.size}
                      onChange={(e) => setNewPet({ ...newPet, size: e.target.value })}
                      required
                    >
                      <option value="small">Small</option>
                      <option value="medium">Medium</option>
                      <option value="large">Large</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description *</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={newPet.description}
                      onChange={(e) => setNewPet({ ...newPet, description: e.target.value })}
                      required
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Image URL *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newPet.images}
                      onChange={(e) => setNewPet({ ...newPet, images: e.target.value })}
                      placeholder="e.g., https://example.com/image.jpg or Images/pet.jpg"
                      required
                    />
                    {newPet.images && (newPet.images.startsWith('http://') || newPet.images.startsWith('https://')) && (
                      <div className="mt-2">
                        <small className="text-muted d-block mb-2">Image Preview:</small>
                        <img
                          src={newPet.images}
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
                  <button type="button" className="btn btn-secondary" onClick={() => setShowAddPetModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Add Pet</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Adopt Modal */}
      {showAdoptModal && selectedPet && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          aria-labelledby="adoptPetModalTitle"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 id="adoptPetModalTitle" className="modal-title">Adopt {selectedPet.name}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowAdoptModal(false)}></button>
              </div>
              <form onSubmit={handleSubmitAdoption}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">First Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={adoptionForm.firstName}
                        onChange={(e) => setAdoptionForm({ ...adoptionForm, firstName: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Last Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={adoptionForm.lastName}
                        onChange={(e) => setAdoptionForm({ ...adoptionForm, lastName: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Email *</label>
                      <input
                        type="email"
                        className="form-control"
                        value={adoptionForm.email}
                        onChange={(e) => setAdoptionForm({ ...adoptionForm, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Phone *</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={adoptionForm.phone}
                        onChange={(e) => setAdoptionForm({ ...adoptionForm, phone: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Address *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={adoptionForm.address}
                        onChange={(e) => setAdoptionForm({ ...adoptionForm, address: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Home Type *</label>
                      <select
                        className="form-select"
                        value={adoptionForm.homeType}
                        onChange={(e) => setAdoptionForm({ ...adoptionForm, homeType: e.target.value })}
                        required
                      >
                        <option value="">Select</option>
                        <option value="house">House</option>
                        <option value="apartment">Apartment</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Do you have other pets? (Optional)</label>
                      <select
                        className="form-select"
                        value={adoptionForm.hasPets}
                        onChange={(e) => setAdoptionForm({ ...adoptionForm, hasPets: e.target.value })}
                      >
                        <option value="">Select</option>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label">Why do you want to adopt? (Optional)</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        value={adoptionForm.reason}
                        onChange={(e) => setAdoptionForm({ ...adoptionForm, reason: e.target.value })}
                      ></textarea>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowAdoptModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Submit Application</button>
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

export default Adopt;
