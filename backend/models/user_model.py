# models/user_model.py
from extensions import db

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    email = db.Column(db.String(120), unique=True)
    password = db.Column(db.String(200))

    # 🔥 NEW FIELDS
    image = db.Column(db.String(200))
    address = db.Column(db.String(200))
    phone = db.Column(db.String(20))

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "image": f"http://localhost:5000/uploads/{self.image}" if self.image else "",
            "address": self.address,
            "phone": self.phone
        }