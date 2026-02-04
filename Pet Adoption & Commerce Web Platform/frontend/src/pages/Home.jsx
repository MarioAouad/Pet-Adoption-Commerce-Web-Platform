import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

const Home = () => {
  useEffect(() => {
    // Initialize Bootstrap carousel
    const carouselElement = document.querySelector('#heroCarousel');
    if (carouselElement && window.bootstrap) {
      new window.bootstrap.Carousel(carouselElement, {
        interval: 5000,
        ride: 'carousel'
      });
    }
  }, []);

  return (
    <>
      <main>
        {/* Hero Carousel */}
        <header className="hero-section" role="banner" aria-label="Featured content">
        <div
          id="heroCarousel"
          className="carousel slide carousel-fade"
          data-bs-ride="carousel"
        >
          <div className="carousel-indicators">
            <button
              type="button"
              data-bs-target="#heroCarousel"
              data-bs-slide-to="0"
              className="active"
              aria-current="true"
              aria-label="Slide 1"
            ></button>
            <button
              type="button"
              data-bs-target="#heroCarousel"
              data-bs-slide-to="1"
              aria-label="Slide 2"
            ></button>
            <button
              type="button"
              data-bs-target="#heroCarousel"
              data-bs-slide-to="2"
              aria-label="Slide 3"
            ></button>
            <button
              type="button"
              data-bs-target="#heroCarousel"
              data-bs-slide-to="3"
              aria-label="Slide 4"
            ></button>
            <button
              type="button"
              data-bs-target="#heroCarousel"
              data-bs-slide-to="4"
              aria-label="Slide 5"
            ></button>
          </div>

          <div className="carousel-inner">
            <div className="carousel-item active hero-slide hero-slide-1">
              <img
                src="/GoldenRetriever.jpg"
                className="d-block w-100"
                alt="Happy Golden Retriever"
              />
              <div className="carousel-caption">
                <h1 className="display-3 fw-bold">Welcome to CompanionCare</h1>
                <p className="lead">Find your perfect companion today</p>
                <Link to="/adopt" className="btn btn-primary mt-3">
                  Start Adopting
                </Link>
              </div>
            </div>

            <div className="carousel-item hero-slide hero-slide-2">
              <img
                src="/CatNature.jpg"
                className="d-block w-100"
                alt="Adorable cat waiting for adoption"
              />
              <div className="carousel-caption">
                <h2 className="display-3 fw-bold">Adopt, Don't Shop</h2>
                <p className="lead">Give a loving home to animals in need</p>
                <Link to="/adopt" className="btn btn-primary mt-3">
                  View Pets
                </Link>
              </div>
            </div>

            <div className="carousel-item hero-slide hero-slide-3">
              <img
                src="/DogsPlaying.jpg"
                className="d-block w-100"
                alt="Beautiful dog breed"
              />
              <div className="carousel-caption">
                <h2 className="display-3 fw-bold">Every Breed Counts</h2>
                <p className="lead">Learn about different breeds and their needs</p>
                <Link to="/breed" className="btn btn-primary mt-3">
                  Explore Breeds
                </Link>
              </div>
            </div>

            <div className="carousel-item hero-slide hero-slide-4">
              <img
                src="/PetHeroSlide4.jpg"
                className="d-block w-100"
                alt="Pet supplies and accessories"
              />
              <div className="carousel-caption">
                <h2 className="display-3 fw-bold">Everything They Need</h2>
                <p className="lead">Quality supplies for your furry friends</p>
                <Link to="/shop" className="btn btn-primary mt-3">
                  Shop Now
                </Link>
              </div>
            </div>

            <div className="carousel-item hero-slide hero-slide-5">
              <img
                src="/PetHero.jpg"
                className="d-block w-100"
                alt="CompanionCare team and mission"
              />
              <div className="carousel-caption">
                <h2 className="display-3 fw-bold">Who We Are</h2>
                <p className="lead">Committed to animal welfare since day one</p>
                <Link to="/about" className="btn btn-primary mt-3">
                  Learn More
                </Link>
              </div>
            </div>
          </div>

          <button
            className="carousel-control-prev"
            type="button"
            data-bs-target="#heroCarousel"
            data-bs-slide="prev"
          >
            <span className="carousel-control-prev-icon" aria-hidden="true"></span>
            <span className="visually-hidden">Previous</span>
          </button>
          <button
            className="carousel-control-next"
            type="button"
            data-bs-target="#heroCarousel"
            data-bs-slide="next"
          >
            <span className="carousel-control-next-icon" aria-hidden="true"></span>
            <span className="visually-hidden">Next</span>
          </button>
        </div>
      </header>

      {/* Did You Know Section */}
      <section className="did-you-know py-5 bg-light">
        <div className="container py-4">
          <h2 className="text-center mb-5 display-5 fw-bold">Did You Know?</h2>

          {/* Dog Fact */}
          <article className="fact-card mb-5">
            <div className="row g-0 align-items-center">
              <div className="col-lg-6">
                <div className="fact-content p-4 p-lg-5">
                  <span className="quote-mark">&ldquo;</span>
                  <h3 className="h4 fw-bold mb-3">Amazing Dog Facts</h3>
                  <p className="lead">
                    Dogs have an incredible ability to form emotional bonds with
                    humans &ndash; studies show they can recognize their owner's
                    scent even after years apart. Many rescue dogs, after being
                    adopted, show deep gratitude and loyalty toward their new
                    families. Adopting a dog doesn't just save its life; it also
                    brings unconditional love, companionship, and even proven
                    mental health benefits to the adopter.
                  </p>
                  <span className="quote-mark text-end d-block">&rdquo;</span>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="fact-image">
                  <img
                    src="/DidYouKnow1.jpg"
                    alt="Happy Golden Retriever"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </article>

          {/* Cat Fact */}
          <article className="fact-card">
            <div className="row g-0 align-items-stretch">
              <div className="col-lg-6 order-lg-2">
                <div className="fact-content p-4 p-lg-5">
                  <span className="quote-mark">&ldquo;</span>
                  <h3 className="h4 fw-bold mb-3">Fascinating Cat Facts</h3>
                  <p className="lead">
                    Cats may seem independent, but they're deeply affectionate
                    once they trust you. Their gentle purring isn't only a sign
                    of comfort &ndash; it actually vibrates at frequencies that
                    can promote healing in bones and tissues. Many cat owners
                    say their pets sense when they're sad or anxious and quietly
                    sit beside them to offer calm, wordless support.
                  </p>
                  <span className="quote-mark text-end d-block">&rdquo;</span>
                </div>
              </div>
              <div className="col-lg-6 order-lg-1">
                <div className="fact-image">
                  <img
                    src="/DidYouKnow2.jpg"
                    alt="Adorable domestic cat"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Call to Action */}
        <section className="cta-section py-5 bg-primary text-white">
        <div className="container text-center py-4">
          <h2 className="display-4 fw-bold mb-3">Ready to Make a Difference?</h2>
          <p className="lead mb-4">
            Every adoption saves a life. Start your journey today.
          </p>
          <Link to="/adopt" className="btn btn-light btn-lg px-5">
            Browse Available Pets
          </Link>
        </div>
      </section>
      </main>
      <Footer />
    </>
  );
};

export default Home;

