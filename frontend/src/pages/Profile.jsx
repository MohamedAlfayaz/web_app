import { useEffect, useState } from "react";
import API from "../api/api";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    image: null,
  });
  const [preview, setPreview] = useState(null);

  // 🔥 Load profile
  useEffect(() => {
    API.get("/auth/profile")
      .then((res) => {
        setUser(res.data);
        setForm({
          name: res.data.name || "",
          address: res.data.address || "",
          phone: res.data.phone || "",
          image: null,
        });
        setPreview(res.data.image);
      })
      .catch(() => alert("Failed to load profile"));
  }, []);

  // 🔥 Handle image
  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setForm({ ...form, image: file });
    setPreview(URL.createObjectURL(file));
  };

  // 🔥 Save profile
  const handleSave = async () => {
    try {
      const data = new FormData();
      data.append("name", form.name);
      data.append("address", form.address);
      data.append("phone", form.phone);

      if (form.image) {
        data.append("image", form.image);
      }

      const res = await API.put("/auth/profile", data);

      setUser(res.data.user);
      setEdit(false);
      alert("Profile updated");
    } catch (err) {
      alert(err?.response?.data?.msg || "Update failed");
    }
  };

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center">
        Loading profile...
      </div>
    );
  }

  return (
    <div className=" bg-gray-100 flex justify-center items-center p-6">

      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">

        {/* Image */}
        <div className="flex justify-center relative">
          <img
            src={preview || "/no-image.png"}
            alt="profile"
            className="h-24 w-24 rounded-full object-cover border"
          />

          {edit && (
            <input
              type="file"
              onChange={handleImage}
              className="absolute opacity-0 h-full w-full cursor-pointer"
            />
          )}
        </div>

        {/* Name */}
        {edit ? (
          <input
            value={form.name}
            onChange={(e)=>setForm({...form,name:e.target.value})}
            className="w-full border mt-4 p-2 rounded text-center"
          />
        ) : (
          <h2 className="text-center text-xl font-bold mt-4">
            {user.name}
          </h2>
        )}

        <p className="text-center text-gray-500 text-sm">
          {user.email}
        </p>

        {/* Details */}
        <div className="mt-6 space-y-3">

          <div className="bg-gray-100 p-3 rounded-lg">
            <p className="text-sm text-gray-500">Mobile</p>
            {edit ? (
              <input
                value={form.phone}
                onChange={(e)=>setForm({...form,phone:e.target.value})}
                className="w-full p-1 rounded"
              />
            ) : (
              <p className="font-semibold">
                {user.phone || "Not added"}
              </p>
            )}
          </div>

          <div className="bg-gray-100 p-3 rounded-lg">
            <p className="text-sm text-gray-500">Address</p>
            {edit ? (
              <input
                value={form.address}
                onChange={(e)=>setForm({...form,address:e.target.value})}
                className="w-full p-1 rounded"
              />
            ) : (
              <p className="font-semibold">
                {user.address || "Not added"}
              </p>
            )}
          </div>

        </div>

        {/* Buttons */}
        <div className="mt-6 flex gap-3">
          {edit ? (
            <>
              <button
                onClick={handleSave}
                className="w-full bg-green-500 text-white py-2 rounded-lg"
              >
                Save
              </button>

              <button
                onClick={() => setEdit(false)}
                className="w-full bg-gray-400 text-white py-2 rounded-lg"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setEdit(true)}
              className="w-full bg-blue-500 text-white py-2 rounded-lg"
            >
              Edit Profile
            </button>
          )}
        </div>

      </div>
    </div>
  );
}