import { useEffect, useState } from "react";
import API from "../api/api";
import { Link, useNavigate } from "react-router-dom";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get("/products/")
      .then((res) => {
        setProducts(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      });
  }, []);

  // 🔥 DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      await API.delete(`/products/${id}`);
      setProducts(products.filter((p) => p.id !== id));
    } catch (err) {
      alert("Delete failed");
    }
  };

  const getImageUrl = (img) => {
    if (!img) return "https://via.placeholder.com/300?text=No+Image";

    // already full URL
    if (img.startsWith("http")) return img;

    // backend gives relative path (VERY COMMON)
    return `http://localhost:5000/${img}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-lg font-semibold">
        Loading products...
      </div>
    );
  }

  return (
    <div className="p-6">

      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-3xl font-bold">🛒 Products</h2>

        <Link
          to="/add"
          className="bg-blue-500 px-4 py-2 rounded-xl text-white"
        >
          + Add Product
        </Link>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          products.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition overflow-hidden"
            >
              {/* Image */}
              <div className="relative h-48 bg-gray-100 overflow-hidden">
                <img
                  src={getImageUrl(p.image)}
                  alt={p.title}
                  className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  loading="lazy"
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/300?text=Image+Error";
                  }}
                />

                <div className="absolute bottom-0 bg-gradient-to-t from-black/60 to-transparent w-full p-2">
                  <p className="text-white text-sm">{p.title}</p>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-semibold text-lg line-clamp-1">
                  {p.title}
                </h3>

                <p className="text-green-600 font-bold text-xl">
                  ₹{p.price}
                </p>

                <p className="text-sm text-gray-600 line-clamp-2">
                  {p.description}
                </p>

                {/* Actions */}
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => navigate(`/edit/${p.id}`)}
                    className="w-full bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(p.id)}
                    className="w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}