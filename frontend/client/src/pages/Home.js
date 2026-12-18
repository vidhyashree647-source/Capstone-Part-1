
import React from "react";
import { Link } from "react-router-dom";

function Home() {
  const categories = [
    {
      title: "Women's Rights",
      description: "Know your rights and legal protections."
    },
    {
      title: "Government Schemes",
      description: "Explore government schemes for women."
    },
    {
      title: "Helplines",
      description: "Find important support helpline numbers."
    },
    {
      title: "Support Organizations",
      description: "Connect with support organizations."
    }
  ];

  return (
    <div className="home">
      <section className="hero">
        <h1>Welcome to Women Support Portal</h1>
        <p>
          Empowering women through awareness, information
          and support.
        </p>
        <Link to="/resources" className="main-button">
          Explore Resources
        </Link>
      </section>

      <section className="category-section">
        <h2>Explore Our Resources</h2>

        <div className="categories">
          {categories.map((item, index) => (
            <div className="category-card" key={index}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <Link to="/resources">View Resources</Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
