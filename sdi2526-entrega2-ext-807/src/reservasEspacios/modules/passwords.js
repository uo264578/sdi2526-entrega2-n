const bcrypt = require('bcryptjs');

/** Cifrado de contraseñas con bcrypt (hash lento y con una sal distinta por usuario). */
module.exports = {
    cifrar: (password) => bcrypt.hash(password, 10),
    comprobar: (password, hash) => bcrypt.compare(password, hash)
};
