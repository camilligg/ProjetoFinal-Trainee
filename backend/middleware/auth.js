const jwt = require('jsonwebtoken');

// O "segurança"
const auth = (req, res, next) => {
  try {
    // 1. Pega o token do cabeçalho "Authorization"
    // O front-end vai enviar algo como: "Bearer [token_aqui]"
    const token = req.headers.authorization.split(' ')[1]; // Pega só o token

    if (!token) {
      return res.status(401).json({ message: 'Não autorizado: Token não fornecido.' });
    }

    // 2. Verifica se o "passe" (token) é válido
    const decodedToken = jwt.verify(token, 'SEGREDO_DO_JWT'); // Usa a mesma chave secreta

    // 3. Se for válido, ele anexa o ID do usuário na requisição
    req.userId = decodedToken.userId;

    // 4. Libera a passagem para o próximo passo (o endpoint real)
    next();

  } catch (error) {
    // 5. Se o token for inválido ou expirado, barra a entrada
    res.status(401).json({ message: 'Não autorizado: Token inválido.' });
  }
};

module.exports = auth;