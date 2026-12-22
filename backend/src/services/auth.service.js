const pool = require("../config/db");
const bcrypt = require("bcrypt");

async function registerUser({ name, email, password }) {

    // 1. Check whether this email is already registered.
    const existingUser = await pool.query(
        "SELECT id FROM users WHERE email = $1",
        [email]
    );

    if (existingUser.rows.length > 0) {
        const error = new Error("An account with this email already exists.");
        error.statusCode = 409;
        throw error;
    }

    // 2. Hash the password.
    const passwordHash = await bcrypt.hash(password, 12);

    // 3. Insert the new user into PostgreSQL.
    const result = await pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, created_at`,
        [name, email, passwordHash]
    );

    return result.rows[0];
}

async function loginUser({ email, password }) {

    // 1. Find the user by email.
    const result = await pool.query(
        `SELECT id, name, email, password_hash
         FROM users
         WHERE email = $1`,
        [email]
    );

    // 2. Check whether the account exists.
    if (result.rows.length === 0) {
        return null;
    }

    const user = result.rows[0];

    // 3. Compare the submitted password with the stored hash.
    const passwordMatches = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!passwordMatches) {
        return null;
    }

    // 4. Return only safe user information.
    return {
        id: user.id,
        name: user.name,
        email: user.email
    };
}

module.exports = {
    registerUser
};

module.exports = {
    registerUser,
    loginUser
};