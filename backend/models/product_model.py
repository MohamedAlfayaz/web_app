from extensions import db
from datetime import datetime

class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    # Basic Info
    title = db.Column(db.String(150), nullable=False)
    price = db.Column(db.Float, nullable=False)
    description = db.Column(db.Text, nullable=True)

    # Image
    image = db.Column(db.String(300), nullable=True)

    # Ownership (important 🔥)
    created_by = db.Column(db.Integer, nullable=True)

    # Timestamps (interview gold ⭐)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "price": self.price,
            "description": self.description,
            "image": self.image,
            "created_by": self.created_by,
            "created_at": self.created_at,
            "updated_at": self.updated_at
        }