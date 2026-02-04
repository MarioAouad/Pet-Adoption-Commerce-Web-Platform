import React, { useState, useEffect } from 'react';
import { breedsAPI } from '../utils/api';
import Footer from '../components/Footer';

const Breed = () => {
  const [breeds, setBreeds] = useState({});
  const [selectedType, setSelectedType] = useState('dog');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadBreeds();
  }, []);

  const loadBreeds = async () => {
    try {
      setLoading(true);
      const data = await breedsAPI.getAll();
      setBreeds(data);
    } catch (error) {
      console.error('Error loading breeds:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterBreeds = (breedList) => {
    if (!searchTerm.trim()) {
      return breedList;
    }
    const term = searchTerm.toLowerCase();
    return breedList.filter(breed => 
      breed.name.toLowerCase().includes(term) ||
      breed.description.toLowerCase().includes(term)
    );
  };

  const currentBreeds = filterBreeds(breeds[selectedType] || []);

  return (
    <>
      <main>
        <header className="page-header bg-primary text-white py-5" role="banner">
          <div className="container text-center">
            <h1 className="display-4 fw-bold mb-3">Pet Breeds</h1>
            <p className="lead">Learn about different breeds and their characteristics</p>
          </div>
        </header>

        <section className="container my-5">
          <div className="row mb-4">
            <div className="col-12">
              <nav className="nav nav-tabs mb-3" role="tablist" aria-label="Breed categories">
                <button
                  className={`nav-link ${selectedType === 'dog' ? 'active' : ''}`}
                  type="button"
                  role="tab"
                  aria-selected={selectedType === 'dog'}
                  style={selectedType === 'dog' ? { backgroundColor: '#198754', color: 'white', borderColor: '#198754' } : { color: 'black' }}
                  onClick={() => {
                    setSelectedType('dog');
                    setSearchTerm('');
                  }}
                >
                  <i className="fas fa-dog me-2"></i>Dogs
                </button>
                <button
                  className={`nav-link ${selectedType === 'cat' ? 'active' : ''}`}
                  type="button"
                  role="tab"
                  aria-selected={selectedType === 'cat'}
                  style={selectedType === 'cat' ? { backgroundColor: '#198754', color: 'white', borderColor: '#198754' } : { color: 'black' }}
                  onClick={() => {
                    setSelectedType('cat');
                    setSearchTerm('');
                  }}
                >
                  <i className="fas fa-cat me-2"></i>Cats
                </button>
                <button
                  className={`nav-link ${selectedType === 'bird' ? 'active' : ''}`}
                  type="button"
                  role="tab"
                  aria-selected={selectedType === 'bird'}
                  style={selectedType === 'bird' ? { backgroundColor: '#198754', color: 'white', borderColor: '#198754' } : { color: 'black' }}
                  onClick={() => {
                    setSelectedType('bird');
                    setSearchTerm('');
                  }}
                >
                  <i className="fas fa-dove me-2"></i>Birds
                </button>
                <button
                  className={`nav-link ${selectedType === 'rabbit' ? 'active' : ''}`}
                  type="button"
                  role="tab"
                  aria-selected={selectedType === 'rabbit'}
                  style={selectedType === 'rabbit' ? { backgroundColor: '#198754', color: 'white', borderColor: '#198754' } : { color: 'black' }}
                  onClick={() => {
                    setSelectedType('rabbit');
                    setSearchTerm('');
                  }}
                >
                  <i className="fas fa-paw me-2"></i>Rabbits
                </button>
              </nav>
              <div className="mb-3">
                <form className="input-group" role="search" aria-label="Search breeds">
                  <span className="input-group-text">
                    <i className="fas fa-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder={`Search ${selectedType} breeds by name or description...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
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
          </div>
        </section>

        <section className="container my-5" aria-live="polite">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading breeds...</span>
              </div>
              <p className="mt-3 text-muted">Loading breed information...</p>
            </div>
          ) : currentBreeds.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-paw fa-3x text-muted mb-3"></i>
              <p className="text-muted">
                {searchTerm 
                  ? `No breeds found matching "${searchTerm}". Try a different search term.`
                  : `No breed information available for ${selectedType}s.`
                }
              </p>
              {searchTerm && (
                <button
                  className="btn btn-outline-primary mt-3"
                  onClick={() => setSearchTerm('')}
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <section className="row g-4" role="list">
              {currentBreeds.map((breed, index) => (
                <article key={index} className="col-md-6 col-lg-4" role="listitem">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <h5 className="card-title">
                        <i className={`fas fa-${
                          selectedType === 'dog' ? 'dog' : 
                          selectedType === 'cat' ? 'cat' : 
                          selectedType === 'bird' ? 'dove' : 
                          'paw'
                        } me-2 text-primary`}></i>
                        {breed.name}
                      </h5>
                      <p className="card-text">{breed.description}</p>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}

          <div className="row mt-5">
            <div className="col-12">
              <div className="alert alert-info">
                <h5 className="alert-heading">
                  <i className="fas fa-info-circle me-2"></i>About Breeds
                </h5>
                <p className="mb-0">
                  Each breed has unique characteristics, temperaments, and care requirements. 
                  When considering adoption, research the breed to ensure it matches your lifestyle 
                  and living situation. Remember, mixed breeds can also make wonderful companions!
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default Breed;
