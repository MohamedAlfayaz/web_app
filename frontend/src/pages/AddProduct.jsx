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
  const { id } = useParams(); // 🔥 detect edit mode

  // 🔥 Load existing product (EDIT MODE)
  useEffect(() => {
    if (id) {
      API.get(`/products/${id}`).then((res) => {
        setForm({
          title: res.data.title,
          price: res.data.price,
          image: null,
          description: res.data.description,
        });
        setPreview(res.data.image);
      });
    }
  }, [id]);

  // 🔥 Upload to Cloudinary
  const uploadImage = async (file) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "YOUR_UPLOAD_PRESET");

    const res = await fetch(
      "https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload",
      {
        method: "POST",
        body: data,
      }
    );

    const result = await res.json();
    return result.secure_url;
  };

  // 🔥 Handle file
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setForm({ ...form, image: file });
    setPreview(URL.createObjectURL(file));
  };

  // 🔥 Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = preview;

      if (form.image) {
        imageUrl = await uploadImage(form.image);
      }

      if (id) {
        // UPDATE
        await API.put(`/products/${id}`, {
          title: form.title,
          price: Number(form.price),
          image: imageUrl,
          description: form.description,
        });
      } else {
        // CREATE
        await API.post("/products/", {
          title: form.title,
          price: Number(form.price),
          image: imageUrl,
          description: form.description,
        });
      }

      navigate("/");
    } catch (err) {
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">

      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-2xl">

        <h2 className="text-2xl font-bold mb-6 text-center">
          {id ? "Edit Product" : "Add Product"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            type="text"
            placeholder="Title"
            value={form.title}
            onChange={(e)=>setForm({...form,title:e.target.value})}
            className="w-full border p-2 rounded"
          />

          <input
            type="number"
            placeholder="Price"
            value={form.price}
            onChange={(e)=>setForm({...form,price:e.target.value})}
            className="w-full border p-2 rounded"
          />

          <input type="file" onChange={handleImageChange} />

          {preview && (
            <img src={preview} className="h-40 mx-auto rounded" />
          )}

          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e)=>setForm({...form,description:e.target.value})}
            className="w-full border p-2 rounded"
          />

          <button
            disabled={loading}
            className="w-full bg-purple-500 text-white py-2 rounded"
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