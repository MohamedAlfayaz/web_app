from flask import Blueprint, request, jsonify, current_app
from models.user_model import User
from extensions import db, bcrypt
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import os
import uuid
from werkzeug.utils import secure_filename

auth_bp = Blueprint("auth", __name__)

# 🔥 REGISTER
@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    if not data.get("email") or not data.get("password"):
        return jsonify({"msg": "Email and password required"}), 400

    existing_user = User.query.filter_by(email=data["email"]).first()
    if existing_user:
        return jsonify({"msg": "Email already exists"}), 400

    hashed_pw = bcrypt.generate_password_hash(data["password"]).decode("utf-8")

    user = User(
        name=data.get("name"),
        email=data["email"],
        password=hashed_pw
    )

    db.session.add(user)
    db.session.commit()

    return jsonify({"msg": "User registered successfully"})


# 🔥 LOGIN
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    user = User.query.filter_by(email=data.get("email")).first()

    if not user or not bcrypt.check_password_hash(user.password, data.get("password")):
        return jsonify({"msg": "Invalid credentials"}), 401

    token = create_access_token(identity=str(user.id))

    return jsonify({
        "token": token,
        "user": user.to_dict()
    })


# 🔥 GET PROFILE (NEW)
@auth_bp.route("/profile", methods=["GET"])
@jwt_required()
def get_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user:
        return jsonify({"msg": "User not found"}), 404

    return jsonify(user.to_dict())


# 🔥 UPDATE PROFILE
@auth_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    try:
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)

        if not user:
            return jsonify({"msg": "User not found"}), 404

        name = request.form.get("name")
        address = request.form.get("address")
        phone = request.form.get("phone")
        file = request.files.get("image")

        # 🔄 Update fields
        if name:
            user.name = name
        if address:
            user.address = address
        if phone:
            if not phone.isdigit():
                return jsonify({"msg": "Invalid phone number"}), 400
            user.phone = phone

        # 🔥 IMAGE VALIDATION + REPLACE
        if file:
            if not file.mimetype.startswith("image/"):
                return jsonify({"msg": "Only image files allowed"}), 400

            # delete old image
            if user.image:
                old_path = os.path.join(current_app.config["UPLOAD_FOLDER"], user.image)
                if os.path.exists(old_path):
                    os.remove(old_path)

            ext = file.filename.split(".")[-1]
            filename = f"{uuid.uuid4()}.{ext}"

            file_path = os.path.join(current_app.config["UPLOAD_FOLDER"], filename)
            file.save(file_path)

            user.image = filename

        db.session.commit()

        return jsonify({
            "msg": "Profile updated",
            "user": user.to_dict()
        })

    except Exception as e:
        return jsonify({"msg": "Error updating profile", "error": str(e)}), 500