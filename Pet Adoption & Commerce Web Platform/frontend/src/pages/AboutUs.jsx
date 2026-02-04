import React from 'react';
import Footer from '../components/Footer';

const AboutUs = () => {
  return (
    <>
      <main>
        <header className="page-header bg-primary text-white py-5" role="banner">
          <div className="container text-center">
            <h1 className="display-4 fw-bold mb-3">About CompanionCare</h1>
            <p className="lead">
              Dedicated to connecting loving families with pets in need since 2020
            </p>
          </div>
        </header>
        <section className="container my-5 py-5" aria-labelledby="missionHeading">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <img
                src="/AboutUsCard.png"
                alt="Happy pets at our shelter"
                className="img-fluid rounded shadow"
              />
            </div>
            <article className="col-lg-6">
              <h2 id="missionHeading" className="display-6 fw-bold mb-4">Our Mission</h2>
              <p className="lead">
                At CompanionCare, we believe every animal deserves a loving home
                and a second chance at happiness.
              </p>
              <p>
                Founded in 2020, our organization has successfully facilitated
                over 2,000 adoptions, connecting families with their perfect
                companions. We work tirelessly to rescue, rehabilitate, and rehome
                animals in need throughout Lebanon.
              </p>
              <p>
                Beyond adoptions, we provide educational resources about pet care,
                breed information, and responsible pet ownership. Our goal is to
                create lasting bonds between pets and people while reducing the
                number of animals in shelters.
              </p>
            </article>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default AboutUs;






