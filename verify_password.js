
const bcrypt = require('bcryptjs');

async function checkPassword() {
    const plain = "Admin@321!3#23@#";
    const hash = "$2a$10$EVkoheSQzHx1HDucf1ZL7Ol3IgFQvoWVq/GL3W3aCoIQQGatuAi0W";
    const ok = await bcrypt.compare(plain, hash);
    console.log(`Password match for ${plain}: ${ok}`);

    const plain2 = "adminpassword";
    const ok2 = await bcrypt.compare(plain2, hash);
    console.log(`Password match for ${plain2}: ${ok2}`);
}

checkPassword();
