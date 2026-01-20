const loginService = require("./login.service");

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await loginService.login(email, password);

    return res.status(200).json(result);
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    
    if (error.message === "Invalid email or password") {
      return res.status(401).json({ message: error.message });
    }

    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { login };
