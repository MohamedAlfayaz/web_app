from flask import Blueprint, request, jsonify, current_app
from models.product_model import Product
from extensions import db
from flask_jwt_extended import jwt_required, get_jwt_identity
import os
from werkzeug.utils import secure_filename
import uuid

product_bp = Blueprint("product", __name__)

# 🔥 GET ALL
@product_bp.route("/", methods=["GET"])
def get_products():
    products = Product.query.all()

    return jsonify([
        {
            "id": p.id,
            "title": p.title,
            "price": p.price,
            "image": f"http://localhost:5000/uploads/{p.image}" if p.image else "",
            "description": p.description
        } for p in products
    ])

# 🔥 GET SINGLE
@product_bp.route("/<int:id>", methods=["GET"])
def get_product(id):
    product = Product.query.get(id)

    if not product:
        return jsonify({"msg": "Product not found"}), 404

    return jsonify({
        "id": product.id,
        "title": product.title,
        "price": product.price,
        "image": f"http://localhost:5000/uploads/{product.image}" if product.image else "",
        "description": product.description
    })

# 🔥 ADD PRODUCT (FILE UPLOAD)
@product_bp.route("/", methods=["POST"])
@jwt_required()
def add_product():
    try:
        title = request.form.get("title")
        price = request.form.get("price")
        description = request.form.get("description")
        file = request.files.get("image")

        if not title or not price:
            return jsonify({"msg": "Title and price required"}), 400

        image_filename = ""

        # 🔥 HANDLE FILE
        if file:
            ext = file.filename.split(".")[-1]
            unique_name = f"{uuid.uuid4()}.{ext}"
            file_path = os.path.join(current_app.config["UPLOAD_FOLDER"], unique_name)
            file.save(file_path)
            image_filename = unique_name

        product = Product(
            title=title,
            price=price,
            image=image_filename,
            description=description
        )

        db.session.add(product)
        db.session.commit()

        return jsonify({"msg": "Product added successfully"}), 201

    except Exception as e:
        return jsonify({"msg": "Error adding product", "error": str(e)}), 500


# 🔥 UPDATE PRODUCT
@product_bp.route("/<int:id>", methods=["PUT"])
@jwt_required()
def update_product(id):
    try:
        product = Product.query.get(id)

        if not product:
            return jsonify({"msg": "Product not found"}), 404

        title = request.form.get("title")
        price = request.form.get("price")
        description = request.form.get("description")
        file = request.files.get("image")

        # 🔄 Update fields
        if title:
            product.title = title
        if price:
            product.price = price
        if description:
            product.description = description

        # 🔥 Replace image if new one uploaded
        if file:
            # delete old image
            if product.image:
                old_path = os.path.join(current_app.config["UPLOAD_FOLDER"], product.image)
                if os.path.exists(old_path):
                    os.remove(old_path)

            ext = file.filename.split(".")[-1]
            unique_name = f"{uuid.uuid4()}.{ext}"
            file_path = os.path.join(current_app.config["UPLOAD_FOLDER"], unique_name)
            file.save(file_path)
            product.image = unique_name

        db.session.commit()

        return jsonify({"msg": "Product updated successfully"})

    except Exception as e:
        return jsonify({"msg": "Error updating product", "error": str(e)}), 500


# 🔥 DELETE PRODUCT
@product_bp.route("/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_product(id):
    try:
        product = Product.query.get(id)

        if not product:
            return jsonify({"msg": "Product not found"}), 404

        # 🔥 DELETE IMAGE FILE ALSO
        if product.image:
            file_path = os.path.join(current_app.config["UPLOAD_FOLDER"], product.image)
            if os.path.exists(file_path):
                os.remove(file_path)

        db.session.delete(product)
        db.session.commit()

        return jsonify({"msg": "Product deleted successfully"})

    except Exception as e:
        return jsonify({"msg": "Error deleting product", "error": str(e)}), 500