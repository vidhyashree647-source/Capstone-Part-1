
import React, { useEffect, useState } from "react";
import { getResources } from "../services/api";

function Resources() {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    getResources()
      .then(setResources)
      .catch(() => setError("Unable to load resources."));
  }, []);

  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      resource.title.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || resource.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="page-container">
      <h1>Women Support Resources</h1>

      <input
        type="text"
        placeholder="Search resources..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        <option value="All">All Categories</option>
        <option value="Women's Rights">Women's Rights</option>
        <option value="Government Schemes">Government Schemes</option>
        <option value="Helplines">Helplines</option>
        <option value="Support Organizations">
          Support Organizations
        </option>
      </select>

      {error && <p>{error}</p>}

      <div className="resource-list">
        {filteredResources.map((resource) => (
          <div className="resource-card" key={resource._id}>
            <h2>{resource.title}</h2>
            <p><strong>Category:</strong> {resource.category}</p>
            <p>{resource.description}</p>

            {resource.contactNumber && (
              <p>Contact: {resource.contactNumber}</p>
            )}

            {resource.websiteLink && (
              <a
                href={resource.websiteLink}
                target="_blank"
                rel="noreferrer"
              >
                Visit Website
              </a>
            )}
          </div>
        ))}
      </div>

      {filteredResources.length === 0 && !error && (
        <p>No resources found.</p>
      )}
    </div>
  );
}

export default Resources;
