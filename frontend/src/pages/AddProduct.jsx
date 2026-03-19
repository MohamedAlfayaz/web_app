import { useState, useEffect } from "react";
import API from "../api/api";
import { useNavigate, useParams } from "react-router-dom";

export default function AddProduct() {
  const [form, setForm] = useState({
    title: "",
    price: "",
    image: null,
    description: "",
  });

  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();

  // 🔥 Load product (EDIT)
  useEffect(() => {
    if (id) {
      API.get(`/products/${id}`).then((res) => {
        setForm({
          title: res.data.title,
          price: res.data.price,
          image: null,
          description: res.data.description,
        });

        // ✅ FIXED (no double URL)
        setPreview(res.data.image);
      });
    }
  }, [id]);

  // 🔥 Handle file
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Only image files allowed");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Max size 2MB");
      return;
    }

    setForm({ ...form, image: file });
    setPreview(URL.createObjectURL(file));
  };

  // 🔥 Remove image
  const removeImage = () => {
    setForm({ ...form, image: null });
    setPreview(null);
  };

  // 🔥 Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();
      data.append("title", form.title);
      data.append("price", form.price);
      data.append("description", form.description);

      if (form.image) {
        data.append("image", form.image);
      }

      if (id) {
        await API.put(`/products/${id}`, data);
      } else {
        await API.post("/products/", data);
      }

      navigate("/");
    } catch (err) {
      alert(err?.response?.data?.msg || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">

      <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-2xl">

        <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">
          {id ? "Edit Product ✏️" : "Add Product 🚀"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Title */}
          <input
            type="text"
            placeholder="Product Title"
            value={form.title}
            onChange={(e)=>setForm({...form,title:e.target.value})}
            className="w-full border px-4 py-2 rounded-xl focus:ring-2 focus:ring-purple-400"
            required
          />

          {/* Price */}
          <input
            type="number"
            placeholder="Price"
            value={form.price}
            onChange={(e)=>setForm({...form,price:e.target.value})}
            className="w-full border px-4 py-2 rounded-xl focus:ring-2 focus:ring-purple-400"
            required
          />

          {/* Upload */}
          <div className="border-2 border-dashed p-5 rounded-xl text-center hover:bg-gray-50">
            <input
              type="file"
              id="fileUpload"
              className="hidden"
              onChange={handleImageChange}
            />
            <label htmlFor="fileUpload" className="cursor-pointer text-gray-600 font-medium">
              {preview ? "Change Image" : "Click to Upload Image"}
            </label>
          </div>

          {/* Preview */}
          {preview && (
            <div className="relative">
              <img
                src={preview}
                alt="preview"
                className="h-48 mx-auto rounded-xl object-cover shadow"
              />

              <button
                type="button"
                onClick={removeImage}
                className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded"
              >
                ✕
              </button>

              {id && !form.image && (
                <p className="text-xs text-center text-gray-500 mt-2">
                  Current image
                </p>
              )}
            </div>
          )}

          {/* Description */}
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e)=>setForm({...form,description:e.target.value})}
            className="w-full border px-4 py-2 rounded-xl focus:ring-2 focus:ring-purple-400"
            rows={4}
          />

          {/* Button */}
          <button
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-xl font-semibold transition disabled:opacity-50"
          >
            {loading
              ? "Processing..."
              : id
              ? "Update Product"
              : "Add Product"}
          </button>

        </form>
      </div>
    </div>
  );
}