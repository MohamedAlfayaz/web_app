from flask import Blueprint, request, jsonify
from models.product_model import Product
from extensions import db
from flask_jwt_extended import jwt_required, get_jwt_identity

product_bp = Blueprint("product", __name__)

@product_bp.route("/", methods=["GET"])
def get_products():
    products = Product.query.all()

    return jsonify([
        {
            "id": p.id,
            "title": p.title,
            "price": p.price,
            "image": p.image,
            "description": p.description
        } for p in products
    ])

@product_bp.route("/<int:id>", methods=["GET"])
def get_product(id):
    product = Product.query.get(id)

    if not product:
        return jsonify({"msg": "Product not found"}), 404

    return jsonify({
        "id": product.id,
        "title": product.title,
        "price": product.price,
        "image": product.image,
        "description": product.description
    })

@product_bp.route("/", methods=["POST"])
@jwt_required()
def add_product():
    try:
        data = request.get_json()

        # 🔥 Validation (don’t skip this)
        if not data:
            return jsonify({"msg": "No data provided"}), 400

        title = data.get("title")
        price = data.get("price")
        image = data.get("image")
        description = data.get("description")

        if not title or not price:
            return jsonify({"msg": "Title and price required"}), 400

        # Optional: get logged-in user
        user_id = int(get_jwt_identity())

        product = Product(
            title=title,
            price=price,
            image=image,
            description=description
        )

        db.session.add(product)
        db.session.commit()

        return jsonify({
            "msg": "Product added successfully",
            "product": {
                "id": product.id,
                "title": product.title,
                "price": product.price
            }
        }), 201

    except Exception as e:
        return jsonify({"msg": "Error adding product", "error": str(e)}), 500

@product_bp.route("/<int:id>", methods=["PUT"])
@jwt_required()
def update_product(id):
    try:
        data = request.get_json()

        if not data:
            return jsonify({"msg": "No data provided"}), 400

        product = Product.query.get(id)

        if not product:
            return jsonify({"msg": "Product not found"}), 404

        # 🔐 Optional: ownership check (strong feature)
        user_id = int(get_jwt_identity())
        if product.created_by and product.created_by != user_id:
            return jsonify({"msg": "Unauthorized"}), 403

        # 🔄 Update only provided fields
        product.title = data.get("title", product.title)
        product.price = data.get("price", product.price)
        product.image = data.get("image", product.image)
        product.description = data.get("description", product.description)

        db.session.commit()

        return jsonify({
            "msg": "Product updated successfully",
            "product": product.to_dict()
        })

    except Exception as e:
        return jsonify({"msg": "Error updating product", "error": str(e)}), 500
    
@product_bp.route("/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_product(id):
    try:
        product = Product.query.get(id)

        if not product:
            return jsonify({"msg": "Product not found"}), 404

        # 🔐 Optional: ownership check (strong feature)
        user_id = int(get_jwt_identity())
        if product.created_by and product.created_by != user_id:
            return jsonify({"msg": "Unauthorized"}), 403

        db.session.delete(product)
        db.session.commit()

        return jsonify({"msg": "Product deleted successfully"})

    except Exception as e:
        return jsonify({"msg": "Error deleting product", "error": str(e)}), 500